const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema(
  {
    worker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    workerProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'WorkerProfile',
      required: true,
      index: true
    },
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      maxlength: 120
    },
    description: {
      type: String,
      required: [true, 'Project description is required'],
      trim: true,
      maxlength: 1000
    },
    category: {
      type: String,
      required: [true, 'Work category is required'],
      trim: true
    },
    images: {
      type: [String],
      default: []
    },
    completionDate: {
      type: Date,
      required: [true, 'Completion date is required']
    },
    location: {
      type: String,
      required: [true, 'Project location is required'],
      trim: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Portfolio', portfolioSchema);
