const mongoose = require('mongoose');

const customerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    fullName: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    mobile: {
      type: String,
      required: true,
      trim: true
    },
    city: {
      type: String,
      required: true,
      trim: true
    },
    address: {
      type: String,
      required: true,
      trim: true
    },
    pinCode: {
      type: String,
      trim: true,
      default: ''
    },
    customerType: {
      type: String,
      enum: ['Homeowner', 'Contractor', 'Business', 'Individual'],
      default: 'Homeowner'
    },
    contactedWorkers: [
      {
        workerProfile: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'WorkerProfile'
        },
        contactedAt: {
          type: Date,
          default: Date.now
        },
        channel: {
          type: String,
          enum: ['Call', 'Job Request', 'Direct Inquiry', 'WhatsApp'],
          default: 'Direct Inquiry'
        },
        note: {
          type: String,
          default: ''
        }
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model('CustomerProfile', customerProfileSchema);
