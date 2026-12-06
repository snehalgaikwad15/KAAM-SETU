const mongoose = require('mongoose');

const savedWorkerSchema = new mongoose.Schema(
  {
    customer: {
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
    notes: {
      type: String,
      trim: true,
      default: ''
    }
  },
  { timestamps: true }
);

savedWorkerSchema.index({ customer: 1, workerProfile: 1 }, { unique: true });

module.exports = mongoose.model('SavedWorker', savedWorkerSchema);
