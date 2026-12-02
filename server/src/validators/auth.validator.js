const { errorResponse } = require('../utils/apiResponse');

const EMAIL_REGEX = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/;
const OTP_REGEX = /^\d{6}$/;

const validateSendRegisterOtp = (req, res, next) => {
  const { email, roleType } = req.body;

  if (!email || !EMAIL_REGEX.test(email.trim())) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'A valid email address is required to send OTP',
    });
  }

  if (roleType && !['CUSTOMER', 'SELLER'].includes(roleType.toUpperCase())) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'Invalid registration role type',
    });
  }

  next();
};

const validateCustomerRegister = (req, res, next) => {
  const { name, email, password, otp } = req.body;

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'Name is required and must be valid',
    });
  }

  if (!email || !EMAIL_REGEX.test(email.trim())) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'A valid email address is required',
    });
  }

  if (!password || password.length < 6) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'Password must be at least 6 characters long',
    });
  }

  if (!otp || !OTP_REGEX.test(String(otp).trim())) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'A valid 6-digit email verification OTP is required',
    });
  }

  // Security check: Never allow user to specify ADMIN or custom roles during public customer signup
  if (req.body.role && req.body.role.toUpperCase() === 'ADMIN') {
    return errorResponse(res, {
      statusCode: 403,
      message: 'Admin account creation is strictly forbidden via public registration',
    });
  }

  next();
};

const validateSellerRegister = (req, res, next) => {
  const { name, email, password, storeName, otp } = req.body;

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'Contact name is required',
    });
  }

  if (!storeName || typeof storeName !== 'string' || storeName.trim().length === 0) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'Store / Brand name is required for seller registration',
    });
  }

  if (!email || !EMAIL_REGEX.test(email.trim())) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'A valid business email address is required',
    });
  }

  if (!password || password.length < 6) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'Password must be at least 6 characters long',
    });
  }

  if (!otp || !OTP_REGEX.test(String(otp).trim())) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'A valid 6-digit email verification OTP is required',
    });
  }

  if (req.body.role && req.body.role.toUpperCase() === 'ADMIN') {
    return errorResponse(res, {
      statusCode: 403,
      message: 'Admin account creation is strictly forbidden via public registration',
    });
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'Email and password are required',
    });
  }

  next();
};

const validateForgotPassword = (req, res, next) => {
  const { email } = req.body;

  if (!email || !/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/.test(email)) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'Please provide a valid email address',
    });
  }

  next();
};

const validateResetPassword = (req, res, next) => {
  const { password } = req.body;

  if (!password || password.length < 6) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'New password must be at least 6 characters long',
    });
  }

  next();
};

module.exports = {
  validateSendRegisterOtp,
  validateCustomerRegister,
  validateSellerRegister,
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
};
