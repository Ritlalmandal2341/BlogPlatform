const mongoose = require('mongoose');

const otpVerificationSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    lowercase: true,
  },
  otp: {
    type: String,
    required: [true, 'OTP is required'],
  },
  type: {
    type: String,
    enum: ['registration', 'forgot-password'],
    required: [true, 'OTP type is required'],
  },
  attempts: {
    type: Number,
    default: 0,
  },
  expiresAt: {
    type: Date,
    required: [true, 'Expiry date is required'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Indexes
otpVerificationSchema.index({ email: 1, type: 1 });
otpVerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const OtpVerification = mongoose.model('OtpVerification', otpVerificationSchema);
module.exports = OtpVerification;
