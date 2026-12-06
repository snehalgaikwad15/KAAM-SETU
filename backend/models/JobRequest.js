const mongoose = require('mongoose');

const jobRequestSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    customerProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CustomerProfile',
      required: true
    },
    worker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    workerProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'WorkerProfile',
      required: true
    },
    jobTitle: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: 140
    },
    requiredProfession: {
      type: String,
      required: [true, 'Required profession is required'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 1500
    },
    requiredSkills: {
      type: [String],
      default: []
    },
    workLocation: {
      type: String,
      required: [true, 'Work location is required'],
      trim: true
    },
    city: {
      type: String,
      trim: true,
      default: ''
    },
    pinCode: {
      type: String,
      trim: true,
      default: ''
    },
    expectedBudget: {
      type: Number,
      required: [true, 'Expected budget is required'],
      min: 100
    },
    jobDate: {
      type: Date,
      required: [true, 'Job date is required']
    },
    contactInfo: {
      type: String,
      required: [true, 'Contact information is required'],
      trim: true
    },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected', 'Completed'],
      default: 'Pending',
      index: true
    },
    workerNote: {
      type: String,
      trim: true,
      default: ''
    },
    matchScore: {
      type: Number,
      min: 0,
      max: 100
    },
    hasReview: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('JobRequest', jobRequestSchema);
