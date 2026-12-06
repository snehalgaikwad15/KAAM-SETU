const mongoose = require('mongoose');

const verificationSchema = new mongoose.Schema(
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
    documentType: {
      type: String,
      enum: [
        'Aadhaar Card (Masked)',
        'PAN Card',
        'Skill India / ITI Certificate',
        'Local Trade License / Shramik Card',
        'Voter ID'
      ],
      required: [true, 'Document type is required']
    },
    documentNumberMasked: {
      type: String,
      required: [true, 'Masked document number is required'],
      trim: true
    },
    documentImage: {
      type: String,
      required: [true, 'Document upload is required']
    },
    selfDeclaration: {
      type: Boolean,
      required: true,
      default: true
    },
    verificationScopeNote: {
      type: String,
      default: 'Platform identity & document check (not a government trade license)'
    },
    status: {
      type: String,
      enum: ['Verification Pending', 'Verified', 'Rejected'],
      default: 'Verification Pending',
      index: true
    },
    adminNotes: {
      type: String,
      trim: true,
      default: ''
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reviewedAt: {
      type: Date
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Verification', verificationSchema);
