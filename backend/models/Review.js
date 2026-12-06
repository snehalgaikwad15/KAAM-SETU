const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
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
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    jobRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobRequest',
      required: true,
      unique: true
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    comment: {
      type: String,
      required: [true, 'Review comment is required'],
      trim: true,
      maxlength: 1000
    },
    isVerifiedJobReview: {
      type: Boolean,
      default: true
    },
    isReported: {
      type: Boolean,
      default: false
    },
    reportReason: {
      type: String,
      trim: true,
      default: ''
    },
    status: {
      type: String,
      enum: ['Published', 'Hidden'],
      default: 'Published'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Review', reviewSchema);
