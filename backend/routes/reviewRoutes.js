const express = require('express');
const Review = require('../models/Review');
const JobRequest = require('../models/JobRequest');
const WorkerProfile = require('../models/WorkerProfile');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

async function recalculateWorkerRating(workerProfileId) {
  const stats = await Review.aggregate([
    { $match: { workerProfile: workerProfileId, status: 'Published' } },
    {
      $group: {
        _id: '$workerProfile',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 }
      }
    }
  ]);

  if (stats.length > 0) {
    await WorkerProfile.findByIdAndUpdate(workerProfileId, {
      averageRating: Math.round(stats[0].avgRating * 10) / 10,
      totalReviews: stats[0].count
    });
  } else {
    await WorkerProfile.findByIdAndUpdate(workerProfileId, {
      averageRating: 0,
      totalReviews: 0
    });
  }
}

// POST /api/reviews - Only customers with a Completed jobRequest can submit a verified review
router.post('/', protect, authorize('customer'), async (req, res) => {
  try {
    const { jobRequestId, rating, comment } = req.body;
    if (!jobRequestId || !rating || !comment) {
      return res.status(400).json({ message: 'Job reference, rating (1-5), and comment are required' });
    }

    const jobRequest = await JobRequest.findById(jobRequestId);
    if (!jobRequest) {
      return res.status(404).json({ message: 'Job request not found' });
    }
    if (String(jobRequest.customer) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only review jobs you requested' });
    }
    if (jobRequest.status !== 'Completed') {
      return res.status(400).json({
        message: 'Verified reviews can only be submitted after the job is marked Completed'
      });
    }

    const existing = await Review.findOne({ jobRequest: jobRequest._id });
    if (existing) {
      return res.status(409).json({ message: 'You have already reviewed this completed job' });
    }

    const review = await Review.create({
      worker: jobRequest.worker,
      workerProfile: jobRequest.workerProfile,
      customer: req.user._id,
      jobRequest: jobRequest._id,
      rating: Number(rating),
      comment: comment.trim(),
      isVerifiedJobReview: true
    });

    jobRequest.hasReview = true;
    await jobRequest.save();
    await recalculateWorkerRating(jobRequest.workerProfile);

    const populated = await Review.findById(review._id).populate('customer', 'fullName');
    res.status(201).json({ message: 'Thank you! Verified job review published.', review: populated });
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ message: error.message || 'Failed to submit review' });
  }
});

// GET /api/reviews/worker/:workerProfileId
router.get('/worker/:workerProfileId', async (req, res) => {
  try {
    const reviews = await Review.find({
      workerProfile: req.params.workerProfileId,
      status: 'Published'
    })
      .populate('customer', 'fullName')
      .sort({ createdAt: -1 });
    res.json({ reviews });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load reviews' });
  }
});

// PATCH /api/reviews/:id/report - Report an abusive or inaccurate review
router.patch('/:id/report', protect, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });

    review.isReported = true;
    review.reportReason = req.body.reason || 'Flagged by user for admin review';
    await review.save();
    res.json({ message: 'Review flagged for admin moderation' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to report review' });
  }
});

module.exports = { router, recalculateWorkerRating };
