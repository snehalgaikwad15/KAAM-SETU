const mongoose = require('mongoose');

const workerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    workerId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },
    fullName: {
      type: String,
      required: true,
      trim: true
    },
    mobile: {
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
    profilePhoto: {
      type: String,
      default: ''
    },
    profession: {
      type: String,
      required: [true, 'Profession is required'],
      trim: true,
      index: true
    },
    skills: {
      type: [String],
      default: [],
      index: true
    },
    experienceYears: {
      type: Number,
      required: true,
      min: 0,
      max: 60,
      default: 0
    },
    state: {
      type: String,
      required: true,
      trim: true,
      default: 'Maharashtra'
    },
    city: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    pinCode: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    fullAddress: {
      type: String,
      required: true,
      trim: true
    },
    coordinates: {
      lat: { type: Number, default: 18.5204 },
      lng: { type: Number, default: 73.8567 }
    },
    languagesKnown: {
      type: [String],
      default: ['Hindi', 'Marathi']
    },
    expectedDailyWage: {
      type: Number,
      required: true,
      min: 100,
      default: 700
    },
    availabilityStatus: {
      type: String,
      enum: ['Available', 'Busy', 'On Leave'],
      default: 'Available',
      index: true
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: ''
    },
    verificationStatus: {
      type: String,
      enum: ['Not Verified', 'Verification Pending', 'Verified'],
      default: 'Not Verified',
      index: true
    },
    isFeatured: {
      type: Boolean,
      default: false
    },
    isActive: {
      type: Boolean,
      default: true
    },
    profileViews: {
      type: Number,
      default: 0
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    totalReviews: {
      type: Number,
      default: 0
    },
    completedJobsCount: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

workerProfileSchema.methods.getProfileCompletion = function (portfolioCount = 0) {
  const checks = [
    Boolean(this.fullName),
    Boolean(this.mobile),
    Boolean(this.email),
    Boolean(this.profilePhoto),
    Boolean(this.profession),
    Array.isArray(this.skills) && this.skills.length > 0,
    this.experienceYears > 0,
    Boolean(this.city && this.pinCode && this.fullAddress),
    Array.isArray(this.languagesKnown) && this.languagesKnown.length > 0,
    this.expectedDailyWage > 0,
    Boolean(this.bio && this.bio.length >= 15),
    portfolioCount > 0
  ];
  const passed = checks.filter(Boolean).length;
  return Math.round((passed / checks.length) * 100);
};

module.exports = mongoose.model('WorkerProfile', workerProfileSchema);
