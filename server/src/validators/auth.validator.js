const { errorResponse } = require('../utils/apiResponse');

const EMAIL_REGEX = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/;
const OTP_REGEX = /^\d{6}$/;

const isNonEmptyString = (val) => typeof val === 'string' && val.trim().length > 0;

const checkPublicRoleEscalation = (req, res) => {
  if (req.body.role === undefined) return false;
  if (typeof req.body.role !== 'string') {
    errorResponse(res, {
      statusCode: 400,
      message: 'Invalid role format specified',
    });
    return true;
  }
  if (req.body.role.trim().toUpperCase() === 'ADMIN') {
    errorResponse(res, {
      statusCode: 403,
      message: 'Admin account creation is strictly forbidden via public registration',
    });
    return true;
  }
  return false;
};

const validateSendRegisterOtp = (req, res, next) => {
  const { email, roleType } = req.body;

  if (!isNonEmptyString(email) || !EMAIL_REGEX.test(email.trim())) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'A valid email address is required to send OTP',
    });
  }

  if (
    roleType !== undefined &&
    (typeof roleType !== 'string' || !['CUSTOMER', 'SELLER'].includes(roleType.trim().toUpperCase()))
  ) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'Invalid registration role type',
    });
  }

  next();
};

const validateCustomerRegister = (req, res, next) => {
  const { name, email, password, otp } = req.body;

  if (!isNonEmptyString(name)) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'Name is required and must be valid',
    });
  }

  if (!isNonEmptyString(email) || !EMAIL_REGEX.test(email.trim())) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'A valid email address is required',
    });
  }

  if (typeof password !== 'string' || password.length < 6) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'Password must be at least 6 characters long',
    });
  }

  if (
    (typeof otp !== 'string' && typeof otp !== 'number') ||
    !OTP_REGEX.test(String(otp).trim())
  ) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'A valid 6-digit email verification OTP is required',
    });
  }

  // Security check: Never allow user to specify ADMIN or custom roles during public customer signup
  if (checkPublicRoleEscalation(req, res)) return;

  next();
};

const validateSellerRegister = (req, res, next) => {
  const { name, email, password, storeName, otp } = req.body;

  if (!isNonEmptyString(name)) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'Contact name is required',
    });
  }

  if (!isNonEmptyString(storeName)) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'Store / Brand name is required for seller registration',
    });
  }

  if (!isNonEmptyString(email) || !EMAIL_REGEX.test(email.trim())) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'A valid business email address is required',
    });
  }

  if (typeof password !== 'string' || password.length < 6) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'Password must be at least 6 characters long',
    });
  }

  if (
    (typeof otp !== 'string' && typeof otp !== 'number') ||
    !OTP_REGEX.test(String(otp).trim())
  ) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'A valid 6-digit email verification OTP is required',
    });
  }

  if (checkPublicRoleEscalation(req, res)) return;

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!isNonEmptyString(email) || typeof password !== 'string' || password.length === 0) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'Valid email and password are required',
    });
  }

  next();
};

const validateForgotPassword = (req, res, next) => {
  const { email } = req.body;

  if (!isNonEmptyString(email) || !EMAIL_REGEX.test(email.trim())) {
    return errorResponse(res, {
      statusCode: 400,
      message: 'Please provide a valid email address',
    });
  }

  next();
};

const validateResetPassword = (req, res, next) => {
  const { password } = req.body;

  if (typeof password !== 'string' || password.length < 6) {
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
