const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const WorkerProfile = require('../models/WorkerProfile');
const CustomerProfile = require('../models/CustomerProfile');
const { protect } = require('../middleware/auth');
const { upload, toPublicUploadUrl } = require('../middleware/upload');
const { getCityInfo } = require('../utils/locationHelper');
const { generateUniqueWorkerId } = require('../utils/workerIdGenerator');

const router = express.Router();

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'kaamsetu_dev_secret', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });

const parseArrayField = (val) => {
  if (!val) return [];
  if (Array.isArray(val)) return val.map((v) => String(v).trim()).filter(Boolean);
  try {
    const parsed = JSON.parse(val);
    if (Array.isArray(parsed)) return parsed.map((v) => String(v).trim()).filter(Boolean);
  } catch (_) {}
  return String(val)
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
};

// POST /api/auth/register/worker
router.post(
  '/register/worker',
  (req, res, next) => {
    req.uploadFolder = 'profiles';
    next();
  },
  upload.single('profilePhoto'),
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('mobile').trim().isLength({ min: 10, max: 15 }).withMessage('Valid mobile number is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('profession').trim().notEmpty().withMessage('Profession is required'),
    body('city').trim().notEmpty().withMessage('City is required'),
    body('pinCode').trim().isLength({ min: 6, max: 6 }).withMessage('Valid 6-digit PIN code is required'),
    body('fullAddress').trim().notEmpty().withMessage('Full address is required')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
      }

      const {
        fullName,
        email,
        mobile,
        password,
        profession,
        skills,
        experienceYears,
        state,
        city,
        pinCode,
        fullAddress,
        languagesKnown,
        expectedDailyWage,
        availabilityStatus,
        bio,
        languagePreference,
        presetPhoto
      } = req.body;

      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing) {
        return res.status(409).json({ message: 'An account with this email already exists.' });
      }

      const user = await User.create({
        fullName,
        email: email.toLowerCase(),
        mobile,
        password,
        role: 'worker',
        languagePreference: languagePreference || 'en'
      });

      const cityInfo = getCityInfo(city);
      const workerId = await generateUniqueWorkerId(city);
      const photoUrl = req.file ? toPublicUploadUrl(req.file.path) : presetPhoto || '';

      const workerProfile = await WorkerProfile.create({
        user: user._id,
        workerId,
        fullName,
        mobile,
        email: email.toLowerCase(),
        profilePhoto: photoUrl,
        profession,
        skills: parseArrayField(skills),
        experienceYears: Number(experienceYears || 0),
        state: state || cityInfo.state || 'Maharashtra',
        city,
        pinCode,
        fullAddress,
        coordinates: {
          lat: cityInfo.lat + (Math.random() - 0.5) * 0.02,
          lng: cityInfo.lng + (Math.random() - 0.5) * 0.02
        },
        languagesKnown: parseArrayField(languagesKnown).length
          ? parseArrayField(languagesKnown)
          : ['Hindi', 'Marathi'],
        expectedDailyWage: Number(expectedDailyWage || 700),
        availabilityStatus: availabilityStatus || 'Available',
        bio: bio || '',
        verificationStatus: 'Not Verified'
      });

      const token = signToken(user._id);
      res.status(201).json({
        message: 'Worker account created successfully!',
        token,
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          mobile: user.mobile,
          role: user.role,
          languagePreference: user.languagePreference
        },
        profile: workerProfile
      });
    } catch (error) {
      console.error('Worker register error:', error);
      res.status(500).json({ message: error.message || 'Failed to register worker' });
    }
  }
);

// POST /api/auth/register/customer
router.post(
  '/register/customer',
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('mobile').trim().isLength({ min: 10, max: 15 }).withMessage('Valid mobile number is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('city').trim().notEmpty().withMessage('City is required'),
    body('address').trim().notEmpty().withMessage('Address is required')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
      }

      const { fullName, email, mobile, password, city, address, pinCode, customerType, languagePreference } =
        req.body;

      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing) {
        return res.status(409).json({ message: 'An account with this email already exists.' });
      }

      const user = await User.create({
        fullName,
        email: email.toLowerCase(),
        mobile,
        password,
        role: 'customer',
        languagePreference: languagePreference || 'en'
      });

      const customerProfile = await CustomerProfile.create({
        user: user._id,
        fullName,
        email: email.toLowerCase(),
        mobile,
        city,
        address,
        pinCode: pinCode || '',
        customerType: customerType || 'Homeowner'
      });

      const token = signToken(user._id);
      res.status(201).json({
        message: 'Customer account created successfully!',
        token,
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          mobile: user.mobile,
          role: user.role,
          languagePreference: user.languagePreference
        },
        profile: customerProfile
      });
    } catch (error) {
      console.error('Customer register error:', error);
      res.status(500).json({ message: error.message || 'Failed to register customer' });
    }
  }
);

// POST /api/auth/login
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
      }

      const { email, password, expectedRole } = req.body;
      const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

      if (!user) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }
      if (!user.isActive) {
        return res.status(403).json({ message: 'Your account has been deactivated. Contact support.' });
      }
      if (expectedRole && user.role !== expectedRole) {
        return res.status(403).json({
          message: `This login portal is for ${expectedRole}s. Your account is registered as ${user.role}.`
        });
      }

      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      user.lastLoginAt = new Date();
      await user.save({ validateBeforeSave: false });

      let profile = null;
      if (user.role === 'worker') {
        profile = await WorkerProfile.findOne({ user: user._id });
      } else if (user.role === 'customer') {
        profile = await CustomerProfile.findOne({ user: user._id });
      }

      const token = signToken(user._id);
      res.json({
        message: 'Logged in successfully',
        token,
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          mobile: user.mobile,
          role: user.role,
          languagePreference: user.languagePreference
        },
        profile
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: 'Login failed. Please try again.' });
    }
  }
);

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  try {
    let profile = null;
    if (req.user.role === 'worker') {
      profile = await WorkerProfile.findOne({ user: req.user._id });
    } else if (req.user.role === 'customer') {
      profile = await CustomerProfile.findOne({ user: req.user._id });
    }
    res.json({
      user: req.user,
      profile
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load profile' });
  }
});

// PATCH /api/auth/language
router.patch('/language', protect, async (req, res) => {
  try {
    const { languagePreference } = req.body;
    if (!['en', 'hi', 'mr'].includes(languagePreference)) {
      return res.status(400).json({ message: 'Invalid language selection' });
    }
    req.user.languagePreference = languagePreference;
    await req.user.save();
    res.json({ languagePreference });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update language preference' });
  }
});

module.exports = router;
