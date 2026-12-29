const express = require('express');
const {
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
} = require('../controllers/auth.controller');
const {
  validateSendRegisterOtp,
  validateCustomerRegister,
  validateSellerRegister,
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
} = require('../validators/auth.validator');
const authenticate = require('../middleware/auth.middleware');
const authorizeRoles = require('../middleware/role.middleware');
const { ROLES } = require('../constants/roles.constants');
const { successResponse } = require('../utils/apiResponse');

const router = express.Router();

// Public auth endpoints
router.post('/send-register-otp', validateSendRegisterOtp, sendRegisterOtp);
router.post('/register', validateCustomerRegister, registerCustomer);
router.post('/seller/register', validateSellerRegister, registerSeller);
router.post('/login', validateLogin, login);
router.post('/logout', logout);
router.post('/forgot-password', validateForgotPassword, forgotPassword);
router.post('/reset-password/:token', validateResetPassword, resetPassword);
router.get('/verify-email/:token', verifyEmail);

// Protected endpoints
router.get('/me', authenticate, getMe);
router.put('/profile', authenticate, updateProfile);
router.put('/change-password', authenticate, changePassword);

// Verification routes for role authorization tests
router.get(
  '/test-role/customer',
  authenticate,
  authorizeRoles(ROLES.CUSTOMER, ROLES.ADMIN),
  (req, res) => {
    return successResponse(res, {
      statusCode: 200,
      message: 'Access granted to customer area',
      data: { user: req.user },
    });
  }
);

router.get(
  '/test-role/seller',
  authenticate,
  authorizeRoles(ROLES.SELLER, ROLES.ADMIN),
  (req, res) => {
    return successResponse(res, {
      statusCode: 200,
      message: 'Access granted to seller area',
      data: { user: req.user },
    });
  }
);

router.get(
  '/test-role/admin',
  authenticate,
  authorizeRoles(ROLES.ADMIN),
  (req, res) => {
    return successResponse(res, {
      statusCode: 200,
      message: 'Access granted to admin area',
      data: { user: req.user },
    });
  }
);

module.exports = router;
