const crypto = require('crypto');
const User = require('../models/user.model');
const notificationService = require('./notification.service');
const OtpVerification = require('../models/otp.model');
const env = require('../config/env.config');
const {
  sendEmail,
  buildOtpEmailTemplate,
  buildPasswordResetEmailTemplate,
} = require('../utils/sendEmail');
const { ROLES, SELLER_STATUS } = require('../constants/roles.constants');

const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
const OTP_RESEND_COOLDOWN_MS = 45 * 1000; // 45 seconds
const MAX_OTP_ATTEMPTS = 5;

const hashOtp = (otp) => crypto.createHash('sha256').update(String(otp).trim()).digest('hex');

class AuthService {
  /**
   * Send a 6-digit email OTP before customer or seller account creation
   */
  async sendRegistrationOtp({ email, roleType = 'CUSTOMER', name = '' }) {
    const normalizedEmail = email.toLowerCase().trim();
    const isSeller = String(roleType).toUpperCase() === 'SELLER';
    const purpose = isSeller ? 'REGISTER_SELLER' : 'REGISTER_CUSTOMER';

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      const error = new Error('An account with this email address already exists');
      error.statusCode = 409;
      throw error;
    }

    const existingOtp = await OtpVerification.findOne({
      email: normalizedEmail,
      purpose,
    });

    if (existingOtp && existingOtp.lastSentAt) {
      const elapsed = Date.now() - new Date(existingOtp.lastSentAt).getTime();
      if (elapsed < OTP_RESEND_COOLDOWN_MS) {
        const waitSeconds = Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000);
        const error = new Error(`Please wait ${waitSeconds}s before requesting another OTP`);
        error.statusCode = 429;
        throw error;
      }
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = hashOtp(otp);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MS);

    await OtpVerification.findOneAndUpdate(
      { email: normalizedEmail, purpose },
      {
        email: normalizedEmail,
        purpose,
        otpHash,
        attempts: 0,
        lastSentAt: new Date(),
        expiresAt,
      },
      { upsert: true, new: true }
    );

    const { htmlContent, textContent } = buildOtpEmailTemplate({
      otp,
      recipientName: name,
      isSeller,
    });

    try {
      await sendEmail({
        toEmail: normalizedEmail,
        toName: name,
        subject: `${otp} is your DehydratedFruits verification code`,
        htmlContent,
        textContent,
      });
    } catch (err) {
      // Remove stored OTP if email delivery fails so user can retry immediately
      await OtpVerification.deleteOne({ email: normalizedEmail, purpose });
      throw err;
    }

    return {
      email: normalizedEmail,
      expiresInSeconds: OTP_EXPIRY_MS / 1000,
    };
  }

  /**
   * Verify and consume a registration OTP
   */
  async verifyRegistrationOtp(email, otp, purpose) {
    const normalizedEmail = email.toLowerCase().trim();
    const record = await OtpVerification.findOne({
      email: normalizedEmail,
      purpose,
    });

    if (!record || record.expiresAt < new Date()) {
      if (record) await OtpVerification.deleteOne({ _id: record._id });
      const error = new Error('OTP is invalid or has expired. Please request a new OTP.');
      error.statusCode = 400;
      throw error;
    }

    if (record.attempts >= MAX_OTP_ATTEMPTS) {
      await OtpVerification.deleteOne({ _id: record._id });
      const error = new Error('Too many failed OTP attempts. Please request a new OTP.');
      error.statusCode = 429;
      throw error;
    }

    if (hashOtp(otp) !== record.otpHash) {
      record.attempts += 1;
      await record.save();
      const remaining = MAX_OTP_ATTEMPTS - record.attempts;
      const error = new Error(
        remaining > 0
          ? `Invalid OTP. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
          : 'Too many failed OTP attempts. Please request a new OTP.'
      );
      error.statusCode = 400;
      throw error;
    }

    await OtpVerification.deleteOne({ _id: record._id });
  }

  /**
   * Register a standard Customer account (requires verified email OTP)
   */
  async registerCustomer({ name, email, password, phone, otp }) {
    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      const error = new Error('An account with this email address already exists');
      error.statusCode = 409;
      throw error;
    }

    await this.verifyRegistrationOtp(normalizedEmail, otp, 'REGISTER_CUSTOMER');

    const user = await User.create({
      name,
      email: normalizedEmail,
      password,
      phone: phone || '',
      role: ROLES.CUSTOMER,
      isEmailVerified: true,
    });

    const token = user.generateAuthToken();

    notificationService
      .notifyAdmins({
        title: 'New Customer Registered',
        message: `${user.name} (${user.email}) joined as a customer.`,
        type: 'NEW_USER',
        link: '/admin/users',
      })
      .catch((err) => console.error('[Notification Error - registerCustomer]:', err.message));

    return {
      user,
      token,
    };
  }

  /**
   * Register a new Seller with initial PENDING status (requires verified email OTP)
   */
  async registerSeller({ name, email, password, storeName, phone, otp }) {
    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      const error = new Error('An account with this email address already exists');
      error.statusCode = 409;
      throw error;
    }

    await this.verifyRegistrationOtp(normalizedEmail, otp, 'REGISTER_SELLER');

    const user = await User.create({
      name,
      email: normalizedEmail,
      password,
      storeName: storeName || '',
      phone: phone || '',
      role: ROLES.SELLER,
      sellerStatus: SELLER_STATUS.PENDING,
      isEmailVerified: true,
    });

    const token = user.generateAuthToken();

    notificationService
      .notifyAdmins({
        title: 'New Seller Registered',
        message: `${user.storeName || user.name} (${user.email}) registered as a seller.`,
        type: 'NEW_USER',
        link: '/admin/sellers',
      })
      .catch((err) => console.error('[Notification Error - registerSeller]:', err.message));

    return {
      user,
      token,
    };
  }

  /**
   * Authenticate a user with email and password
   */
  async loginUser({ email, password }) {
    const normalizedEmail = String(email).toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      const error = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      const error = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    const token = user.generateAuthToken();

    return {
      user,
      token,
    };
  }

  /**
   * Fetch authenticated user's current profile
   */
  async getUserProfile(userId) {
    const user = await User.findById(userId);
    if (!user) {
      const error = new Error('User profile not found');
      error.statusCode = 404;
      throw error;
    }
    return user;
  }

  /**
   * Initiate forgot password flow
   */
  async forgotPassword(email) {
    const normalizedEmail = String(email).toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      // Don't leak registered status, return standard confirmation
      return { message: 'If that email address is registered, password reset instructions have been sent.' };
    }

    const resetRawToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = crypto
      .createHash('sha256')
      .update(resetRawToken)
      .digest('hex');
    user.resetPasswordExpires = Date.now() + 30 * 60 * 1000; // 30 minutes

    await user.save({ validateBeforeSave: false });

    const resetUrl = `${env.CLIENT_URL.replace(/\/$/, '')}/reset-password/${resetRawToken}`;
    const { htmlContent, textContent } = buildPasswordResetEmailTemplate({
      resetUrl,
      recipientName: user.name,
    });

    try {
      await sendEmail({
        toEmail: user.email,
        toName: user.name,
        subject: 'Reset your DehydratedFruits password',
        htmlContent,
        textContent,
      });
    } catch (err) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save({ validateBeforeSave: false });
      throw err;
    }

    return {
      message: 'If that email address is registered, password reset instructions have been sent.',
    };
  }

  /**
   * Complete password reset
   */
  async resetPassword(token, newPassword) {
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      const error = new Error('Password reset token is invalid or has expired');
      error.statusCode = 400;
      throw error;
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    const authToken = user.generateAuthToken();

    return {
      message: 'Password has been successfully updated',
      user,
      token: authToken,
    };
  }

  /**
   * Verify account email address
   */
  async verifyEmail(token) {
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      emailVerificationToken: hashedToken,
      emailVerificationExpires: { $gt: Date.now() },
    });

    if (!user) {
      const error = new Error('Email verification token is invalid or has expired');
      error.statusCode = 400;
      throw error;
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    return {
      message: 'Email address successfully verified',
      user,
    };
  }
}

module.exports = new AuthService();
