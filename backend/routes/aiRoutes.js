const express = require('express');
const WorkerProfile = require('../models/WorkerProfile');
const Portfolio = require('../models/Portfolio');
const { parseRequirementPrompt, scoreWorkerForRequirement } = require('../utils/aiMatcher');

const router = express.Router();

// POST /api/ai/match - AI-Powered Worker Recommendations
router.post('/match', async (req, res) => {
  try {
    const {
      prompt = '',
      profession = '',
      skills = [],
      city = '',
      pinCode = '',
      minExperience = 0,
      maxBudget = 0
    } = req.body;

    const parsedFromPrompt = prompt ? parseRequirementPrompt(prompt) : {};

    const criteria = {
      prompt,
      profession: profession || parsedFromPrompt.profession || '',
      skills:
        Array.isArray(skills) && skills.length > 0
          ? skills
          : typeof skills === 'string' && skills.trim()
          ? skills.split(',').map((s) => s.trim())
          : parsedFromPrompt.skills || [],
      city: city || parsedFromPrompt.city || '',
      pinCode: pinCode || parsedFromPrompt.pinCode || '',
      minExperience: Number(minExperience || parsedFromPrompt.minExperience || 0),
      maxBudget: Number(maxBudget || parsedFromPrompt.maxBudget || 0)
    };

    const workers = await WorkerProfile.find({ isActive: true }).lean();
    const workerIds = workers.map((w) => w._id);
    const portfolioCounts = await Portfolio.aggregate([
      { $match: { workerProfile: { $in: workerIds } } },
      { $group: { _id: '$workerProfile', count: { $sum: 1 } } }
    ]);
    const countMap = {};
    portfolioCounts.forEach((p) => {
      countMap[String(p._id)] = p.count;
    });

    const scored = workers
      .map((worker) => {
        const aiResult = scoreWorkerForRequirement(worker, criteria);
        return {
          ...worker,
          portfolioCount: countMap[String(worker._id)] || 0,
          matchPercentage: aiResult.matchPercentage,
          matchBreakdown: aiResult.breakdown,
          distanceKm: aiResult.distanceKm,
          matchReasons: aiResult.reasons
        };
      })
      .sort((a, b) => b.matchPercentage - a.matchPercentage || b.averageRating - a.averageRating)
      .slice(0, 12);

    res.json({
      title: 'AI-Powered Worker Recommendations',
      engine: process.env.GEMINI_API_KEY ? 'hybrid-ai-matcher' : 'transparent-rule-based-v1',
      extractedCriteria: criteria,
      recommendations: scored
    });
  } catch (error) {
    console.error('AI matching error:', error);
    res.status(500).json({ message: 'Failed to generate AI worker recommendations' });
  }
});

module.exports = router;
