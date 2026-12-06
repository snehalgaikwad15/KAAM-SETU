const express = require('express');
const CustomerProfile = require('../models/CustomerProfile');
const SavedWorker = require('../models/SavedWorker');
const JobRequest = require('../models/JobRequest');
const WorkerProfile = require('../models/WorkerProfile');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/customers/dashboard/me
router.get('/dashboard/me', protect, authorize('customer'), async (req, res) => {
  try {
    const profile = await CustomerProfile.findOne({ user: req.user._id }).populate(
      'contactedWorkers.workerProfile',
      'fullName profession city workerId profilePhoto mobile averageRating verificationStatus availabilityStatus expectedDailyWage'
    );
    if (!profile) {
      return res.status(404).json({ message: 'Customer profile not found' });
    }

    const [savedWorkers, jobRequests] = await Promise.all([
      SavedWorker.find({ customer: req.user._id })
        .populate('workerProfile')
        .sort({ createdAt: -1 }),
      JobRequest.find({ customer: req.user._id })
        .populate('workerProfile', 'fullName profession city workerId profilePhoto mobile verificationStatus')
        .sort({ createdAt: -1 })
    ]);

    res.json({
      profile,
      stats: {
        totalRequests: jobRequests.length,
        pendingRequests: jobRequests.filter((r) => r.status === 'Pending').length,
        acceptedRequests: jobRequests.filter((r) => r.status === 'Accepted').length,
        completedRequests: jobRequests.filter((r) => r.status === 'Completed').length,
        savedCount: savedWorkers.length,
        contactedCount: profile.contactedWorkers.length
      },
      savedWorkers,
      jobRequests,
      contactedWorkers: profile.contactedWorkers
    });
  } catch (error) {
    console.error('Customer dashboard error:', error);
    res.status(500).json({ message: 'Failed to load customer dashboard' });
  }
});

// PUT /api/customers/profile/me
router.put('/profile/me', protect, authorize('customer'), async (req, res) => {
  try {
    const profile = await CustomerProfile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ message: 'Customer profile not found' });

    const { fullName, mobile, city, address, pinCode, customerType } = req.body;
    if (fullName) {
      profile.fullName = fullName;
      req.user.fullName = fullName;
    }
    if (mobile) {
      profile.mobile = mobile;
      req.user.mobile = mobile;
    }
    if (city) profile.city = city;
    if (address) profile.address = address;
    if (pinCode !== undefined) profile.pinCode = pinCode;
    if (customerType) profile.customerType = customerType;

    await Promise.all([profile.save(), req.user.save()]);
    res.json({ message: 'Customer profile updated', profile });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update profile' });
  }
});

// POST /api/customers/saved/:workerProfileId - Toggle save/unsave worker
router.post('/saved/:workerProfileId', protect, authorize('customer'), async (req, res) => {
  try {
    const { workerProfileId } = req.params;
    const workerExists = await WorkerProfile.exists({ _id: workerProfileId });
    if (!workerExists) {
      return res.status(404).json({ message: 'Worker not found' });
    }

    const existing = await SavedWorker.findOne({
      customer: req.user._id,
      workerProfile: workerProfileId
    });

    if (existing) {
      await existing.deleteOne();
      return res.json({ saved: false, message: 'Removed from saved workers' });
    }

    await SavedWorker.create({
      customer: req.user._id,
      workerProfile: workerProfileId,
      notes: req.body.notes || ''
    });

    res.status(201).json({ saved: true, message: 'Worker saved to your list' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to toggle saved worker' });
  }
});

// GET /api/customers/saved
router.get('/saved', protect, authorize('customer'), async (req, res) => {
  try {
    const saved = await SavedWorker.find({ customer: req.user._id })
      .populate('workerProfile')
      .sort({ createdAt: -1 });
    res.json({ savedWorkers: saved });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load saved workers' });
  }
});

// POST /api/customers/contact/:workerProfileId - Log contacting a worker
router.post('/contact/:workerProfileId', protect, authorize('customer'), async (req, res) => {
  try {
    const profile = await CustomerProfile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ message: 'Customer profile not found' });

    const worker = await WorkerProfile.findById(req.params.workerProfileId);
    if (!worker) return res.status(404).json({ message: 'Worker not found' });

    profile.contactedWorkers.unshift({
      workerProfile: worker._id,
      channel: req.body.channel || 'Direct Inquiry',
      note: req.body.note || '',
      contactedAt: new Date()
    });
    // Keep last 50 contact events
    profile.contactedWorkers = profile.contactedWorkers.slice(0, 50);
    await profile.save();

    res.json({
      message: 'Contact recorded',
      workerContact: {
        fullName: worker.fullName,
        mobile: worker.mobile,
        email: worker.email,
        workerId: worker.workerId
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to record contact' });
  }
});

module.exports = router;
