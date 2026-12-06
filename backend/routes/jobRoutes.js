const express = require('express');
const JobRequest = require('../models/JobRequest');
const Job = require('../models/Job');
const JobApplication = require('../models/JobApplication');
const WorkerProfile = require('../models/WorkerProfile');
const CustomerProfile = require('../models/CustomerProfile');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// ==================== DIRECT JOB REQUESTS ====================

// POST /api/jobs/requests - Customer sends a direct job request to a worker
router.post('/requests', protect, authorize('customer'), async (req, res) => {
  try {
    const customerProfile = await CustomerProfile.findOne({ user: req.user._id });
    if (!customerProfile) {
      return res.status(404).json({ message: 'Customer profile not found' });
    }

    const {
      workerProfileId,
      jobTitle,
      requiredProfession,
      description,
      requiredSkills,
      workLocation,
      city,
      pinCode,
      expectedBudget,
      jobDate,
      contactInfo,
      matchScore
    } = req.body;

    const workerProfile = await WorkerProfile.findById(workerProfileId);
    if (!workerProfile) {
      return res.status(404).json({ message: 'Target worker not found' });
    }

    const skillsArr = Array.isArray(requiredSkills)
      ? requiredSkills
      : String(requiredSkills || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    const jobRequest = await JobRequest.create({
      customer: req.user._id,
      customerProfile: customerProfile._id,
      worker: workerProfile.user,
      workerProfile: workerProfile._id,
      jobTitle,
      requiredProfession: requiredProfession || workerProfile.profession,
      description,
      requiredSkills: skillsArr,
      workLocation,
      city: city || customerProfile.city,
      pinCode: pinCode || '',
      expectedBudget: Number(expectedBudget),
      jobDate: new Date(jobDate),
      contactInfo: contactInfo || customerProfile.mobile,
      matchScore: matchScore ? Number(matchScore) : undefined
    });

    // Also record in contactedWorkers if not already logged recently
    const alreadyContacted = customerProfile.contactedWorkers.some(
      (c) => String(c.workerProfile) === String(workerProfile._id) && c.channel === 'Job Request'
    );
    if (!alreadyContacted) {
      customerProfile.contactedWorkers.push({
        workerProfile: workerProfile._id,
        channel: 'Job Request',
        note: jobTitle
      });
      await customerProfile.save();
    }

    res.status(201).json({ message: 'Job request sent to worker!', jobRequest });
  } catch (error) {
    console.error('Create job request error:', error);
    res.status(500).json({ message: error.message || 'Failed to submit job request' });
  }
});

// GET /api/jobs/requests/my - Get job requests for logged-in worker or customer
router.get('/requests/my', protect, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'worker') {
      query = { worker: req.user._id };
    } else if (req.user.role === 'customer') {
      query = { customer: req.user._id };
    }

    const requests = await JobRequest.find(query)
      .populate('workerProfile', 'fullName profession city workerId profilePhoto mobile expectedDailyWage verificationStatus')
      .populate('customerProfile', 'fullName city mobile email customerType')
      .sort({ createdAt: -1 });

    res.json({ requests });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load job requests' });
  }
});

// PATCH /api/jobs/requests/:id/status - Worker accepts/rejects or Customer/Worker marks completed
router.patch('/requests/:id/status', protect, async (req, res) => {
  try {
    const { status, workerNote } = req.body;
    const validStatuses = ['Pending', 'Accepted', 'Rejected', 'Completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid job request status' });
    }

    const jobRequest = await JobRequest.findById(req.params.id);
    if (!jobRequest) {
      return res.status(404).json({ message: 'Job request not found' });
    }

    const isWorkerOwner = String(jobRequest.worker) === String(req.user._id);
    const isCustomerOwner = String(jobRequest.customer) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';

    if (!isWorkerOwner && !isCustomerOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to update this job request' });
    }

    // Enforce sensible role rules
    if ((status === 'Accepted' || status === 'Rejected') && !isWorkerOwner && !isAdmin) {
      return res.status(403).json({ message: 'Only the assigned worker can accept or reject a request' });
    }
    if (status === 'Completed' && jobRequest.status !== 'Accepted' && !isAdmin) {
      return res.status(400).json({ message: 'Only an accepted job can be marked as completed' });
    }

    const prevStatus = jobRequest.status;
    jobRequest.status = status;
    if (workerNote !== undefined) jobRequest.workerNote = workerNote;
    await jobRequest.save();

    if (status === 'Completed' && prevStatus !== 'Completed') {
      await WorkerProfile.findByIdAndUpdate(jobRequest.workerProfile, {
        $inc: { completedJobsCount: 1 }
      });
    }

    res.json({ message: `Job request marked as ${status}`, jobRequest });
  } catch (error) {
    console.error('Update job request status error:', error);
    res.status(500).json({ message: 'Failed to update job request status' });
  }
});

// ==================== OPEN JOBS & WORKER APPLICATIONS ====================

// GET /api/jobs/open - List open jobs workers can apply for
router.get('/open', async (req, res) => {
  try {
    const { profession, city } = req.query;
    const filter = { status: 'Open' };
    if (profession && profession !== 'All') {
      filter.requiredProfession = { $regex: profession, $options: 'i' };
    }
    if (city && city !== 'All') {
      filter.city = { $regex: city, $options: 'i' };
    }
    const jobs = await Job.find(filter)
      .populate('customerProfile', 'fullName city customerType')
      .sort({ createdAt: -1 });
    res.json({ jobs });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load open jobs' });
  }
});

// POST /api/jobs/open - Customer posts an open job board listing
router.post('/open', protect, authorize('customer'), async (req, res) => {
  try {
    const customerProfile = await CustomerProfile.findOne({ user: req.user._id });
    if (!customerProfile) return res.status(404).json({ message: 'Customer profile not found' });

    const { title, requiredProfession, description, requiredSkills, city, pinCode, workLocation, expectedBudget, jobDate, contactInfo } =
      req.body;

    const job = await Job.create({
      postedByCustomer: req.user._id,
      customerProfile: customerProfile._id,
      title,
      requiredProfession,
      description,
      requiredSkills: Array.isArray(requiredSkills)
        ? requiredSkills
        : String(requiredSkills || '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
      city: city || customerProfile.city,
      pinCode: pinCode || '',
      workLocation,
      expectedBudget: Number(expectedBudget),
      jobDate: new Date(jobDate),
      contactInfo: contactInfo || customerProfile.mobile
    });

    res.status(201).json({ message: 'Open job posted', job });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to post open job' });
  }
});

// POST /api/jobs/open/:jobId/apply - Worker applies to an open job
router.post('/open/:jobId/apply', protect, authorize('worker'), async (req, res) => {
  try {
    const workerProfile = await WorkerProfile.findOne({ user: req.user._id });
    if (!workerProfile) return res.status(404).json({ message: 'Worker profile not found' });

    const job = await Job.findById(req.params.jobId);
    if (!job || job.status !== 'Open') {
      return res.status(404).json({ message: 'Job is no longer open' });
    }

    const existing = await JobApplication.findOne({ job: job._id, worker: req.user._id });
    if (existing) {
      return res.status(409).json({ message: 'You have already applied to this job' });
    }

    const application = await JobApplication.create({
      job: job._id,
      worker: req.user._id,
      workerProfile: workerProfile._id,
      coverNote: req.body.coverNote || '',
      proposedDailyWage: req.body.proposedDailyWage
        ? Number(req.body.proposedDailyWage)
        : workerProfile.expectedDailyWage
    });

    res.status(201).json({ message: 'Application submitted successfully', application });
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit application' });
  }
});

// GET /api/jobs/applications/my - Worker's submitted job applications
router.get('/applications/my', protect, authorize('worker'), async (req, res) => {
  try {
    const applications = await JobApplication.find({ worker: req.user._id })
      .populate({
        path: 'job',
        populate: { path: 'customerProfile', select: 'fullName city customerType' }
      })
      .sort({ createdAt: -1 });
    res.json({ applications });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load applications' });
  }
});

module.exports = router;
