const express = require('express');
const Verification = require('../models/Verification');
const WorkerProfile = require('../models/WorkerProfile');
const { protect, authorize } = require('../middleware/auth');
const { upload, toPublicUploadUrl } = require('../middleware/upload');

const router = express.Router();

// GET /api/verifications/me - Worker checks their verification requests
router.get('/me', protect, authorize('worker'), async (req, res) => {
  try {
    const profile = await WorkerProfile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ message: 'Worker profile not found' });

    const requests = await Verification.find({ workerProfile: profile._id }).sort({ createdAt: -1 });
    res.json({
      currentStatus: profile.verificationStatus,
      requests
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load verification requests' });
  }
});

// POST /api/verifications - Worker submits identity document (NEVER auto-verifies!)
router.post(
  '/',
  protect,
  authorize('worker'),
  (req, res, next) => {
    req.uploadFolder = 'documents';
    next();
  },
  upload.single('documentImage'),
  async (req, res) => {
    try {
      const profile = await WorkerProfile.findOne({ user: req.user._id });
      if (!profile) return res.status(404).json({ message: 'Worker profile not found' });

      const { documentType, documentNumberMasked, selfDeclaration, demoDocumentUrl } = req.body;
      if (!documentType || !documentNumberMasked) {
        return res.status(400).json({ message: 'Document type and masked number are required' });
      }

      const documentImage = req.file
        ? toPublicUploadUrl(req.file.path)
        : demoDocumentUrl || '/uploads/samples/sample-id-doc.svg';

      const verification = await Verification.create({
        worker: req.user._id,
        workerProfile: profile._id,
        documentType,
        documentNumberMasked,
        documentImage,
        selfDeclaration: selfDeclaration !== 'false',
        status: 'Verification Pending'
      });

      // Always set status to Verification Pending — Admin must review and approve!
      profile.verificationStatus = 'Verification Pending';
      await profile.save();

      res.status(201).json({
        message: 'Verification request submitted. An admin will review your document shortly.',
        verification,
        verificationStatus: profile.verificationStatus
      });
    } catch (error) {
      console.error('Verification submit error:', error);
      res.status(500).json({ message: error.message || 'Failed to submit verification document' });
    }
  }
);

module.exports = router;
