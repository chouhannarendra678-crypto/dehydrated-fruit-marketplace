const authService = require('../services/auth.service');
const { successResponse } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Send email OTP before customer or seller registration
 * @route   POST /api/v1/auth/send-register-otp
 * @access  Public
 */
const sendRegisterOtp = asyncHandler(async (req, res) => {
  const { email, roleType, name } = req.body;
  const result = await authService.sendRegistrationOtp({ email, roleType, name });

  return successResponse(res, {
    statusCode: 200,
    message: `Verification OTP sent to ${result.email}`,
    data: result,
  });
});

/**
 * @desc    Register a new customer
 * @route   POST /api/v1/auth/register
 * @access  Public
 */
const registerCustomer = asyncHandler(async (req, res) => {
  const { name, email, password, phone, otp } = req.body;
  const result = await authService.registerCustomer({ name, email, password, phone, otp });

  return successResponse(res, {
    statusCode: 201,
    message: 'Customer account registered successfully',
    data: result,
  });
});

/**
 * @desc    Register a new seller
 * @route   POST /api/v1/auth/seller/register
 * @access  Public
 */
const registerSeller = asyncHandler(async (req, res) => {
  const { name, email, password, storeName, phone, otp } = req.body;
  const result = await authService.registerSeller({
    name,
    email,
    password,
    storeName,
    phone,
    otp,
  });

  return successResponse(res, {
    statusCode: 201,
    message: 'Seller account registered successfully. Verification pending.',
    data: result,
  });
});

/**
 * @desc    Authenticate user & get token
 * @route   POST /api/v1/auth/login
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.loginUser({ email, password });

  return successResponse(res, {
    statusCode: 200,
    message: 'Login successful',
    data: result,
  });
});

/**
 * @desc    Logout user / invalidate session
 * @route   POST /api/v1/auth/logout
 * @access  Public / Protected
 */
const logout = asyncHandler(async (req, res) => {
  return successResponse(res, {
    statusCode: 200,
    message: 'Logout successful',
    data: {},
  });
});

/**
 * @desc    Get currently logged-in user profile
 * @route   GET /api/v1/auth/me
 * @access  Protected (Customer, Seller, Admin)
 */
const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getUserProfile(req.user._id);

  return successResponse(res, {
    statusCode: 200,
    message: 'Profile retrieved successfully',
    data: { user },
  });
});

/**
 * @desc    Forgot password request
 * @route   POST /api/v1/auth/forgot-password
 * @access  Public
 */
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const result = await authService.forgotPassword(email);

  return successResponse(res, {
    statusCode: 200,
    message: result.message,
    data: result,
  });
});

/**
 * @desc    Reset password using token
 * @route   POST /api/v1/auth/reset-password/:token
 * @access  Public
 */
const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;
  const result = await authService.resetPassword(token, password);

  return successResponse(res, {
    statusCode: 200,
    message: result.message,
    data: result,
  });
});

/**
 * @desc    Verify email address
 * @route   GET /api/v1/auth/verify-email/:token
 * @access  Public
 */
const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const result = await authService.verifyEmail(token);

  return successResponse(res, {
    statusCode: 200,
    message: result.message,
    data: result,
  });
});

const User = require('../models/user.model');

/**
 * @desc    Update authenticated user's profile (name, phone)
 * @route   PUT /api/v1/auth/profile
 * @access  Private
 */
const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  if (!name || !String(name).trim()) {
    const err = new Error('Full name is required.');
    err.statusCode = 400;
    throw err;
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    const err = new Error('User not found.');
    err.statusCode = 404;
    throw err;
  }

  user.name = String(name).trim();
  if (phone !== undefined) {
    user.phone = String(phone).trim();
  }
  await user.save();

  return successResponse(res, {
    statusCode: 200,
    message: 'Profile updated successfully',
    data: { user },
  });
});

/**
 * @desc    Change authenticated user's password
 * @route   PUT /api/v1/auth/change-password
 * @access  Private
 */
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    const err = new Error('Current password and new password are required.');
    err.statusCode = 400;
    throw err;
  }
  if (String(newPassword).length < 6) {
    const err = new Error('New password must be at least 6 characters long.');
    err.statusCode = 400;
    throw err;
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    const err = new Error('User not found.');
    err.statusCode = 404;
    throw err;
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    const err = new Error('Current password is incorrect.');
    err.statusCode = 400;
    throw err;
  }

  user.password = newPassword;
  await user.save();

  return successResponse(res, {
    statusCode: 200,
    message: 'Password updated successfully',
  });
});

module.exports = {
  sendRegisterOtp,
  registerCustomer,
  registerSeller,
  login,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
  verifyEmail,
  updateProfile,
  changePassword,
};
