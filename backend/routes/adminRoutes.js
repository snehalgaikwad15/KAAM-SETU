const express = require('express');
const User = require('../models/User');
const WorkerProfile = require('../models/WorkerProfile');
const CustomerProfile = require('../models/CustomerProfile');
const JobRequest = require('../models/JobRequest');
const Verification = require('../models/Verification');
const Review = require('../models/Review');
const { protect, authorize } = require('../middleware/auth');
const { recalculateWorkerRating } = require('./reviewRoutes');

const router = express.Router();

// Protect all admin routes
router.use(protect, authorize('admin'));

// GET /api/admin/overview
router.get('/overview', async (req, res) => {
  try {
    const [
      totalWorkers,
      activeWorkers,
      verifiedWorkers,
      totalCustomers,
      totalJobRequests,
      completedJobs,
      pendingVerifications,
      reportedReviews
    ] = await Promise.all([
      WorkerProfile.countDocuments(),
      WorkerProfile.countDocuments({ isActive: true, availabilityStatus: 'Available' }),
      WorkerProfile.countDocuments({ verificationStatus: 'Verified' }),
      CustomerProfile.countDocuments(),
      JobRequest.countDocuments(),
      JobRequest.countDocuments({ status: 'Completed' }),
      Verification.countDocuments({ status: 'Verification Pending' }),
      Review.countDocuments({ isReported: true })
    ]);

    const professionBreakdown = await WorkerProfile.aggregate([
      { $group: { _id: '$profession', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const cityBreakdown = await WorkerProfile.aggregate([
      { $group: { _id: '$city', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      stats: {
        totalWorkers,
        activeWorkers,
        verifiedWorkers,
        totalCustomers,
        totalJobRequests,
        completedJobs,
        pendingVerifications,
        reportedReviews
      },
      professionBreakdown,
      cityBreakdown
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load admin overview' });
  }
});

// GET /api/admin/workers
router.get('/workers', async (req, res) => {
  try {
    const workers = await WorkerProfile.find().sort({ createdAt: -1 });
    res.json({ workers });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load workers' });
  }
});

// PATCH /api/admin/workers/:id - Toggle active/featured or status
router.patch('/workers/:id', async (req, res) => {
  try {
    const worker = await WorkerProfile.findById(req.params.id);
    if (!worker) return res.status(404).json({ message: 'Worker not found' });

    if (req.body.isActive !== undefined) {
      worker.isActive = Boolean(req.body.isActive);
      await User.findByIdAndUpdate(worker.user, { isActive: worker.isActive });
    }
    if (req.body.isFeatured !== undefined) {
      worker.isFeatured = Boolean(req.body.isFeatured);
    }

    await worker.save();
    res.json({ message: 'Worker account updated', worker });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update worker' });
  }
});

// GET /api/admin/customers
router.get('/customers', async (req, res) => {
  try {
    const customers = await CustomerProfile.find().sort({ createdAt: -1 });
    res.json({ customers });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load customers' });
  }
});

// GET /api/admin/verifications
router.get('/verifications', async (req, res) => {
  try {
    const verifications = await Verification.find()
      .populate('workerProfile', 'fullName workerId profession city mobile profilePhoto verificationStatus')
      .sort({ createdAt: -1 });
    res.json({ verifications });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load verification requests' });
  }
});

// PATCH /api/admin/verifications/:id - Approve or Reject verification
router.patch('/verifications/:id', async (req, res) => {
  try {
    const { decision, adminNotes } = req.body;
    if (!['Verified', 'Rejected'].includes(decision)) {
      return res.status(400).json({ message: 'Decision must be Verified or Rejected' });
    }

    const verification = await Verification.findById(req.params.id);
    if (!verification) return res.status(404).json({ message: 'Verification record not found' });

    verification.status = decision;
    verification.adminNotes = adminNotes || '';
    verification.reviewedBy = req.user._id;
    verification.reviewedAt = new Date();
    await verification.save();

    const workerStatus = decision === 'Verified' ? 'Verified' : 'Not Verified';
    await WorkerProfile.findByIdAndUpdate(verification.workerProfile, {
      verificationStatus: workerStatus
    });

    res.json({
      message: `Verification ${decision === 'Verified' ? 'approved' : 'rejected'}`,
      verification
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to process verification request' });
  }
});

// GET /api/admin/job-requests
router.get('/job-requests', async (req, res) => {
  try {
    const requests = await JobRequest.find()
      .populate('workerProfile', 'fullName workerId profession city')
      .populate('customerProfile', 'fullName city mobile')
      .sort({ createdAt: -1 });
    res.json({ requests });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load job requests' });
  }
});

// GET /api/admin/reviews/reported
router.get('/reviews/reported', async (req, res) => {
  try {
    const reviews = await Review.find({ $or: [{ isReported: true }, { status: 'Hidden' }] })
      .populate('workerProfile', 'fullName workerId profession')
      .populate('customer', 'fullName email')
      .sort({ createdAt: -1 });
    res.json({ reviews });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load reported reviews' });
  }
});

// PATCH /api/admin/reviews/:id
router.patch('/reviews/:id', async (req, res) => {
  try {
    const { action } = req.body; // 'hide' or 'dismiss'
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });

    if (action === 'hide') {
      review.status = 'Hidden';
    } else if (action === 'dismiss') {
      review.status = 'Published';
      review.isReported = false;
      review.reportReason = '';
    }
    await review.save();
    await recalculateWorkerRating(review.workerProfile);

    res.json({ message: 'Review moderation updated', review });
  } catch (error) {
    res.status(500).json({ message: 'Failed to moderate review' });
  }
});

module.exports = router;
