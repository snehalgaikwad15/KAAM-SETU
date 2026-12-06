const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    postedByCustomer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    customerProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CustomerProfile',
      required: true
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: 140
    },
    requiredProfession: {
      type: String,
      required: [true, 'Required profession is required'],
      trim: true,
      index: true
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
    city: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    pinCode: {
      type: String,
      trim: true,
      default: ''
    },
    workLocation: {
      type: String,
      required: true,
      trim: true
    },
    expectedBudget: {
      type: Number,
      required: true,
      min: 100
    },
    jobDate: {
      type: Date,
      required: true
    },
    contactInfo: {
      type: String,
      required: true,
      trim: true
    },
    status: {
      type: String,
      enum: ['Open', 'In Progress', 'Completed', 'Closed'],
      default: 'Open',
      index: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Job', jobSchema);
