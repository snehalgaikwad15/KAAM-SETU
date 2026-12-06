const express = require('express');
const Portfolio = require('../models/Portfolio');
const WorkerProfile = require('../models/WorkerProfile');
const { protect, authorize } = require('../middleware/auth');
const { upload, toPublicUploadUrl } = require('../middleware/upload');

const router = express.Router();

// GET /api/portfolio/worker/:workerProfileId
router.get('/worker/:workerProfileId', async (req, res) => {
  try {
    const items = await Portfolio.find({ workerProfile: req.params.workerProfileId }).sort({
      completionDate: -1
    });
    res.json({ items });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch portfolio' });
  }
});

// GET /api/portfolio/me
router.get('/me', protect, authorize('worker'), async (req, res) => {
  try {
    const items = await Portfolio.find({ worker: req.user._id }).sort({ createdAt: -1 });
    res.json({ items });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch your portfolio' });
  }
});

// POST /api/portfolio
router.post(
  '/',
  protect,
  authorize('worker'),
  (req, res, next) => {
    req.uploadFolder = 'portfolio';
    next();
  },
  upload.array('images', 5),
  async (req, res) => {
    try {
      const profile = await WorkerProfile.findOne({ user: req.user._id });
      if (!profile) {
        return res.status(404).json({ message: 'Worker profile not found' });
      }

      const { title, description, category, completionDate, location, sampleImage } = req.body;
      if (!title || !description || !category || !completionDate || !location) {
        return res.status(400).json({ message: 'All project fields are required' });
      }

      let images = (req.files || []).map((f) => toPublicUploadUrl(f.path));
      if (images.length === 0 && sampleImage) {
        images = [sampleImage];
      }

      const project = await Portfolio.create({
        worker: req.user._id,
        workerProfile: profile._id,
        title,
        description,
        category,
        images,
        completionDate: new Date(completionDate),
        location
      });

      res.status(201).json({ message: 'Portfolio project added', project });
    } catch (error) {
      console.error('Create portfolio error:', error);
      res.status(500).json({ message: error.message || 'Failed to add portfolio project' });
    }
  }
);

// PUT /api/portfolio/:id
router.put(
  '/:id',
  protect,
  authorize('worker'),
  (req, res, next) => {
    req.uploadFolder = 'portfolio';
    next();
  },
  upload.array('images', 5),
  async (req, res) => {
    try {
      const project = await Portfolio.findById(req.params.id);
      if (!project) {
        return res.status(404).json({ message: 'Portfolio project not found' });
      }
      if (String(project.worker) !== String(req.user._id)) {
        return res.status(403).json({ message: 'Not authorized to edit this project' });
      }

      const { title, description, category, completionDate, location } = req.body;
      if (title) project.title = title;
      if (description) project.description = description;
      if (category) project.category = category;
      if (completionDate) project.completionDate = new Date(completionDate);
      if (location) project.location = location;

      if (req.files && req.files.length > 0) {
        const newUrls = req.files.map((f) => toPublicUploadUrl(f.path));
        project.images = [...project.images, ...newUrls];
      }

      await project.save();
      res.json({ message: 'Project updated successfully', project });
    } catch (error) {
      res.status(500).json({ message: 'Failed to update portfolio project' });
    }
  }
);

// DELETE /api/portfolio/:id
router.delete('/:id', protect, authorize('worker'), async (req, res) => {
  try {
    const project = await Portfolio.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    if (String(project.worker) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Not authorized to delete this project' });
    }

    await project.deleteOne();
    res.json({ message: 'Portfolio project deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete project' });
  }
});

module.exports = router;
