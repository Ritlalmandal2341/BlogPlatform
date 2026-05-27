const bcrypt = require('bcryptjs');
const User = require('../models/User');
const OtpVerification = require('../models/OtpVerification');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendResponse } = require('../utils/ApiResponse');
const { generateToken, setTokenCookie } = require('../utils/generateToken');
const { sendEmail } = require('../config/email');
const { OTP_EXPIRY_MINUTES, OTP_LENGTH, MAX_OTP_ATTEMPTS } = require('../config/constants');

/**
 * Generate a random numeric OTP of specified length.
 */
const generateOtp = (length = OTP_LENGTH) => {
  let otp = '';
  for (let i = 0; i < length; i++) {
    otp += Math.floor(Math.random() * 10).toString();
  }
  return otp;
};

/**
 * POST /api/auth/register
 * Register a new user and send verification OTP.
 */
const register = asyncHandler(async (req, res) => {
  const { name, email, username, password } = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({ $or: [{ email }, { username }] });
  if (existingUser) {
    if (existingUser.email === email) {
      throw new ApiError(400, 'Email is already registered');
    }
    throw new ApiError(400, 'Username is already taken');
  }

  // Create user (not verified yet)
  const user = await User.create({ name, email, username, password });

  // Generate & send OTP
  const otp = generateOtp();
  const hashedOtp = await bcrypt.hash(otp, 10);

  // Remove any existing OTPs for this email
  await OtpVerification.deleteMany({ email, type: 'registration' });

  await OtpVerification.create({
    email,
    otp: hashedOtp,
    type: 'registration',
    expiresAt: new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000),
  });

  await sendEmail(
    email,
    'Verify Your Email — Blog Platform',
    `<div style="font-family: 'Inter', sans-serif; max-width: 500px; margin: 0 auto; padding: 30px; background: #0F172A; border-radius: 16px; color: #F9FAFB;">
      <h2 style="margin-bottom: 10px; color: #3B82F6;">Welcome to Blog Platform!</h2>
      <p style="color: #94A3B8;">Hi ${name}, here's your verification code:</p>
      <div style="text-align: center; margin: 24px 0;">
        <span style="font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #FBBF24; background: rgba(59,130,246,0.1); padding: 16px 32px; border-radius: 12px; display: inline-block;">${otp}</span>
      </div>
      <p style="color: #94A3B8; font-size: 14px;">This code expires in ${OTP_EXPIRY_MINUTES} minutes.</p>
    </div>`
  );

  sendResponse(res, 201, 'Registration successful. Please verify your email with the OTP sent.', {
    email: user.email,
  });
});

/**
 * POST /api/auth/send-otp
 * Resend verification OTP.
 */
const sendOtp = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (!user) throw new ApiError(404, 'No account found with this email');
  if (user.isVerified) throw new ApiError(400, 'Email is already verified');

  const otp = generateOtp();
  const hashedOtp = await bcrypt.hash(otp, 10);

  await OtpVerification.deleteMany({ email, type: 'registration' });

  await OtpVerification.create({
    email,
    otp: hashedOtp,
    type: 'registration',
    expiresAt: new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000),
  });

  await sendEmail(
    email,
    'Your Verification Code — Blog Platform',
    `<div style="font-family: 'Inter', sans-serif; max-width: 500px; margin: 0 auto; padding: 30px; background: #0F172A; border-radius: 16px; color: #F9FAFB;">
      <h2 style="color: #3B82F6;">Verification Code</h2>
      <p style="color: #94A3B8;">Your new OTP code is:</p>
      <div style="text-align: center; margin: 24px 0;">
        <span style="font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #FBBF24; background: rgba(59,130,246,0.1); padding: 16px 32px; border-radius: 12px; display: inline-block;">${otp}</span>
      </div>
      <p style="color: #94A3B8; font-size: 14px;">Expires in ${OTP_EXPIRY_MINUTES} minutes.</p>
    </div>`
  );

  sendResponse(res, 200, 'OTP sent successfully');
});

/**
 * POST /api/auth/verify-otp
 * Verify email OTP for registration, issue JWT.
 */
const verifyOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;

  const otpRecord = await OtpVerification.findOne({ email, type: 'registration' });
  if (!otpRecord) throw new ApiError(400, 'OTP not found or expired. Please request a new one.');

  if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
    await OtpVerification.deleteOne({ _id: otpRecord._id });
    throw new ApiError(429, 'Too many failed attempts. Please request a new OTP.');
  }

  if (new Date() > otpRecord.expiresAt) {
    await OtpVerification.deleteOne({ _id: otpRecord._id });
    throw new ApiError(400, 'OTP has expired. Please request a new one.');
  }

  const isMatch = await bcrypt.compare(otp, otpRecord.otp);
  if (!isMatch) {
    otpRecord.attempts += 1;
    await otpRecord.save();
    throw new ApiError(400, `Invalid OTP. ${MAX_OTP_ATTEMPTS - otpRecord.attempts} attempts remaining.`);
  }

  // Mark user as verified
  const user = await User.findOneAndUpdate({ email }, { isVerified: true }, { new: true });
  if (!user) throw new ApiError(404, 'User not found');

  await OtpVerification.deleteOne({ _id: otpRecord._id });

  // Issue JWT
  const token = generateToken(user._id);
  setTokenCookie(res, token);

  sendResponse(res, 200, 'Email verified successfully', { user });
});

/**
 * POST /api/auth/login
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) throw new ApiError(401, 'Invalid email or password');

  if (user.isBanned) throw new ApiError(403, 'Your account has been suspended. Contact support.');

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new ApiError(401, 'Invalid email or password');

  if (!user.isVerified) {
    throw new ApiError(403, 'Please verify your email first');
  }

  const token = generateToken(user._id);
  setTokenCookie(res, token);

  // Remove password from response
  user.password = undefined;

  sendResponse(res, 200, 'Login successful', { user });
});

/**
 * POST /api/auth/forgot-password
 */
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (!user) throw new ApiError(404, 'No account found with this email');

  const otp = generateOtp();
  const hashedOtp = await bcrypt.hash(otp, 10);

  await OtpVerification.deleteMany({ email, type: 'forgot-password' });

  await OtpVerification.create({
    email,
    otp: hashedOtp,
    type: 'forgot-password',
    expiresAt: new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000),
  });

  await sendEmail(
    email,
    'Reset Your Password — Blog Platform',
    `<div style="font-family: 'Inter', sans-serif; max-width: 500px; margin: 0 auto; padding: 30px; background: #0F172A; border-radius: 16px; color: #F9FAFB;">
      <h2 style="color: #3B82F6;">Password Reset</h2>
      <p style="color: #94A3B8;">Use this code to reset your password:</p>
      <div style="text-align: center; margin: 24px 0;">
        <span style="font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #FBBF24; background: rgba(59,130,246,0.1); padding: 16px 32px; border-radius: 12px; display: inline-block;">${otp}</span>
      </div>
      <p style="color: #94A3B8; font-size: 14px;">Expires in ${OTP_EXPIRY_MINUTES} minutes. If you didn't request this, please ignore.</p>
    </div>`
  );

  sendResponse(res, 200, 'Password reset OTP sent to your email');
});

/**
 * POST /api/auth/verify-forgot-otp
 */
const verifyForgotOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;

  const otpRecord = await OtpVerification.findOne({ email, type: 'forgot-password' });
  if (!otpRecord) throw new ApiError(400, 'OTP not found or expired');

  if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
    await OtpVerification.deleteOne({ _id: otpRecord._id });
    throw new ApiError(429, 'Too many failed attempts. Please request a new OTP.');
  }

  if (new Date() > otpRecord.expiresAt) {
    await OtpVerification.deleteOne({ _id: otpRecord._id });
    throw new ApiError(400, 'OTP has expired');
  }

  const isMatch = await bcrypt.compare(otp, otpRecord.otp);
  if (!isMatch) {
    otpRecord.attempts += 1;
    await otpRecord.save();
    throw new ApiError(400, `Invalid OTP. ${MAX_OTP_ATTEMPTS - otpRecord.attempts} attempts remaining.`);
  }

  sendResponse(res, 200, 'OTP verified. You can now reset your password.');
});

/**
 * POST /api/auth/reset-password
 */
const resetPassword = asyncHandler(async (req, res) => {
  const { email, otp, newPassword } = req.body;

  const otpRecord = await OtpVerification.findOne({ email, type: 'forgot-password' });
  if (!otpRecord) throw new ApiError(400, 'OTP not found or expired. Please request again.');

  const isMatch = await bcrypt.compare(otp, otpRecord.otp);
  if (!isMatch) throw new ApiError(400, 'Invalid OTP');

  const user = await User.findOne({ email }).select('+password');
  if (!user) throw new ApiError(404, 'User not found');

  user.password = newPassword;
  await user.save();

  await OtpVerification.deleteOne({ _id: otpRecord._id });

  sendResponse(res, 200, 'Password reset successful. You can now login with your new password.');
});

/**
 * POST /api/auth/logout
 */
const logout = asyncHandler(async (req, res) => {
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0),
    path: '/',
  });

  sendResponse(res, 200, 'Logged out successfully');
});

/**
 * GET /api/auth/me
 */
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(404, 'User not found');

  sendResponse(res, 200, 'User fetched successfully', { user });
});

module.exports = {
  register,
  sendOtp,
  verifyOtp,
  login,
  forgotPassword,
  verifyForgotOtp,
  resetPassword,
  logout,
  getMe,
};
