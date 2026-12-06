const mongoose = require('mongoose');

const jobApplicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
      index: true
    },
    worker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    workerProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'WorkerProfile',
      required: true
    },
    coverNote: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: ''
    },
    proposedDailyWage: {
      type: Number,
      min: 100
    },
    status: {
      type: String,
      enum: ['Applied', 'Shortlisted', 'Accepted', 'Rejected'],
      default: 'Applied'
    }
  },
  { timestamps: true }
);

jobApplicationSchema.index({ job: 1, worker: 1 }, { unique: true });

module.exports = mongoose.model('JobApplication', jobApplicationSchema);
