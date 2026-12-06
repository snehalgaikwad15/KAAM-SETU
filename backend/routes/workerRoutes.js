const express = require('express');
const mongoose = require('mongoose');
const WorkerProfile = require('../models/WorkerProfile');
const Portfolio = require('../models/Portfolio');
const JobRequest = require('../models/JobRequest');
const Review = require('../models/Review');
const Verification = require('../models/Verification');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const { upload, toPublicUploadUrl } = require('../middleware/upload');
const { getCityInfo } = require('../utils/locationHelper');

const router = express.Router();

// GET /api/workers - Smart Discovery with search, filters, and sorting
router.get('/', async (req, res) => {
  try {
    const {
      q,
      profession,
      skill,
      city,
      pinCode,
      minExperience,
      availability,
      minRating,
      verificationStatus,
      sort = 'highest_rated',
      featured,
      limit = 50
    } = req.query;

    const filter = { isActive: true };

    if (profession && profession !== 'All') {
      filter.profession = { $regex: profession, $options: 'i' };
    }
    if (skill) {
      filter.skills = { $elemMatch: { $regex: skill, $options: 'i' } };
    }
    if (city && city !== 'All') {
      filter.city = { $regex: city, $options: 'i' };
    }
    if (pinCode) {
      filter.pinCode = { $regex: pinCode.trim(), $options: 'i' };
    }
    if (minExperience) {
      filter.experienceYears = { $gte: Number(minExperience) };
    }
    if (availability && availability !== 'All') {
      filter.availabilityStatus = availability;
    }
    if (minRating) {
      filter.averageRating = { $gte: Number(minRating) };
    }
    if (verificationStatus && verificationStatus !== 'All') {
      filter.verificationStatus = verificationStatus;
    }
    if (featured === 'true') {
      filter.isFeatured = true;
    }
    if (q) {
      const regex = { $regex: q.trim(), $options: 'i' };
      filter.$or = [
        { fullName: regex },
        { profession: regex },
        { city: regex },
        { pinCode: regex },
        { workerId: regex },
        { skills: regex },
        { bio: regex }
      ];
    }

    let sortObj = { averageRating: -1, totalReviews: -1 };
    if (sort === 'most_experienced') {
      sortObj = { experienceYears: -1, averageRating: -1 };
    } else if (sort === 'recently_joined') {
      sortObj = { createdAt: -1 };
    } else if (sort === 'lowest_wage') {
      sortObj = { expectedDailyWage: 1 };
    }

    const workers = await WorkerProfile.find(filter)
      .sort(sortObj)
      .limit(Math.min(Number(limit) || 50, 100))
      .lean();

    // Attach portfolio count for quick trust preview
    const workerIds = workers.map((w) => w._id);
    const portfolioCounts = await Portfolio.aggregate([
      { $match: { workerProfile: { $in: workerIds } } },
      { $group: { _id: '$workerProfile', count: { $sum: 1 } } }
    ]);
    const countMap = {};
    portfolioCounts.forEach((p) => {
      countMap[String(p._id)] = p.count;
    });

    const enriched = workers.map((w) => ({
      ...w,
      portfolioCount: countMap[String(w._id)] || 0
    }));

    res.json({ workers: enriched, total: enriched.length });
  } catch (error) {
    console.error('Get workers error:', error);
    res.status(500).json({ message: 'Failed to fetch workers' });
  }
});

// GET /api/workers/stats/platform - Public homepage statistics
router.get('/stats/platform', async (req, res) => {
  try {
    const [totalWorkers, verifiedWorkers, portfolioCount, completedJobs, categories] = await Promise.all([
      WorkerProfile.countDocuments({ isActive: true }),
      WorkerProfile.countDocuments({ isActive: true, verificationStatus: 'Verified' }),
      Portfolio.countDocuments(),
      JobRequest.countDocuments({ status: 'Completed' }),
      WorkerProfile.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$profession', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ])
    ]);

    res.json({
      totalWorkers,
      verifiedWorkers,
      portfolioCount,
      completedJobs,
      categories
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load platform stats' });
  }
});

// GET /api/workers/dashboard/me - Worker Dashboard Overview
router.get('/dashboard/me', protect, authorize('worker'), async (req, res) => {
  try {
    const profile = await WorkerProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ message: 'Worker profile not found' });
    }

    const [portfolioItems, jobRequests, reviews, latestVerification] = await Promise.all([
      Portfolio.find({ workerProfile: profile._id }).sort({ createdAt: -1 }),
      JobRequest.find({ worker: req.user._id }).sort({ createdAt: -1 }),
      Review.find({ workerProfile: profile._id, status: 'Published' })
        .populate('customer', 'fullName')
        .sort({ createdAt: -1 }),
      Verification.findOne({ workerProfile: profile._id }).sort({ createdAt: -1 })
    ]);

    const receivedRequests = jobRequests.length;
    const acceptedJobs = jobRequests.filter((j) => j.status === 'Accepted' || j.status === 'Completed').length;
    const pendingRequests = jobRequests.filter((j) => j.status === 'Pending').length;
    const completedJobs = jobRequests.filter((j) => j.status === 'Completed').length;
    const profileCompletion = profile.getProfileCompletion(portfolioItems.length);

    res.json({
      profile,
      stats: {
        profileCompletion,
        profileViews: profile.profileViews,
        portfolioProjects: portfolioItems.length,
        receivedRequests,
        pendingRequests,
        acceptedJobs,
        completedJobs,
        averageRating: profile.averageRating,
        totalReviews: profile.totalReviews
      },
      portfolioItems,
      recentRequests: jobRequests.slice(0, 5),
      reviews,
      latestVerification
    });
  } catch (error) {
    console.error('Worker dashboard error:', error);
    res.status(500).json({ message: 'Failed to load worker dashboard' });
  }
});

// PUT /api/workers/profile/me - Update worker profile, skills, availability
router.put(
  '/profile/me',
  protect,
  authorize('worker'),
  (req, res, next) => {
    req.uploadFolder = 'profiles';
    next();
  },
  upload.single('profilePhoto'),
  async (req, res) => {
    try {
      const profile = await WorkerProfile.findOne({ user: req.user._id });
      if (!profile) {
        return res.status(404).json({ message: 'Worker profile not found' });
      }

      const updatable = [
        'fullName',
        'mobile',
        'profession',
        'experienceYears',
        'state',
        'city',
        'pinCode',
        'fullAddress',
        'expectedDailyWage',
        'availabilityStatus',
        'bio'
      ];

      updatable.forEach((field) => {
        if (req.body[field] !== undefined) {
          profile[field] =
            field === 'experienceYears' || field === 'expectedDailyWage'
              ? Number(req.body[field])
              : req.body[field];
        }
      });

      if (req.body.skills !== undefined) {
        profile.skills = Array.isArray(req.body.skills)
          ? req.body.skills.map((s) => String(s).trim()).filter(Boolean)
          : String(req.body.skills)
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean);
      }

      if (req.body.languagesKnown !== undefined) {
        profile.languagesKnown = Array.isArray(req.body.languagesKnown)
          ? req.body.languagesKnown.map((s) => String(s).trim()).filter(Boolean)
          : String(req.body.languagesKnown)
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean);
      }

      if (req.body.city) {
        const info = getCityInfo(req.body.city);
        profile.coordinates = { lat: info.lat, lng: info.lng };
      }

      if (req.file) {
        profile.profilePhoto = toPublicUploadUrl(req.file.path);
      }

      await profile.save();

      if (req.body.fullName || req.body.mobile) {
        if (req.body.fullName) req.user.fullName = req.body.fullName;
        if (req.body.mobile) req.user.mobile = req.body.mobile;
        await req.user.save();
      }

      res.json({ message: 'Profile updated successfully', profile });
    } catch (error) {
      console.error('Update worker profile error:', error);
      res.status(500).json({ message: error.message || 'Failed to update profile' });
    }
  }
);

// GET /api/workers/:identifier - Public Worker Profile (by Mongo _id or Worker ID e.g. KS-PNQ-1001)
router.get('/:identifier', optionalAuth, async (req, res) => {
  try {
    const { identifier } = req.params;
    let query = {};
    if (mongoose.Types.ObjectId.isValid(identifier)) {
      query = { _id: identifier };
    } else {
      query = { workerId: identifier.toUpperCase() };
    }

    const profile = await WorkerProfile.findOne(query);
    if (!profile) {
      return res.status(404).json({ message: 'Worker profile not found' });
    }

    // Increment profile views when viewed by someone other than the worker themselves
    if (!req.user || String(req.user._id) !== String(profile.user)) {
      profile.profileViews += 1;
      await profile.save();
    }

    const [portfolio, reviews] = await Promise.all([
      Portfolio.find({ workerProfile: profile._id }).sort({ completionDate: -1 }),
      Review.find({ workerProfile: profile._id, status: 'Published' })
        .populate('customer', 'fullName')
        .sort({ createdAt: -1 })
    ]);

    res.json({
      profile,
      portfolio,
      reviews,
      profileCompletion: profile.getProfileCompletion(portfolio.length)
    });
  } catch (error) {
    console.error('Get worker profile error:', error);
    res.status(500).json({ message: 'Failed to load worker profile' });
  }
});

module.exports = router;
