const env = require('../config/env.config');

/**
 * Send transactional email via Brevo HTTPS REST API (Port 443)
 * Works seamlessly on Render Free Tier without SMTP port blocks.
 */
const sendEmail = async ({ toEmail, toName = '', subject, htmlContent, textContent }) => {
  if (!env.BREVO_API_KEY || !env.BREVO_SENDER_EMAIL) {
    const error = new Error(
      'Email service is not configured. Please set BREVO_API_KEY and BREVO_SENDER_EMAIL.'
    );
    error.statusCode = 500;
    throw error;
  }

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'api-key': env.BREVO_API_KEY,
    },
    body: JSON.stringify({
      sender: {
        email: env.BREVO_SENDER_EMAIL,
        name: env.BREVO_SENDER_NAME || 'DehydratedFruits',
      },
      to: [
        {
          email: toEmail,
          ...(toName ? { name: toName } : {}),
        },
      ],
      subject,
      htmlContent,
      ...(textContent ? { textContent } : {}),
    }),
  });

  if (!response.ok) {
    let errorBody = {};
    try {
      errorBody = await response.json();
    } catch (_) {}
    const error = new Error(
      errorBody?.message || `Failed to send verification email (status ${response.status})`
    );
    error.statusCode = 502;
    throw error;
  }

  return await response.json();
};

/**
 * Build branded OTP verification email HTML & text
 */
const buildOtpEmailTemplate = ({ otp, recipientName = '', isSeller = false }) => {
  const accountLabel = isSeller ? 'Seller Partner' : 'Customer';
  const greeting = recipientName ? `Hi ${recipientName},` : 'Hello,';

  const htmlContent = `
    <div style="background-color:#EEE5D4;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#16231C;">
      <div style="max-width:520px;margin:0 auto;background-color:#FAF7F0;border:1px solid #D6C8AF;border-radius:12px;overflow:hidden;">
        <div style="background-color:#1D4A35;padding:20px 24px;color:#EEE5D4;">
          <h1 style="margin:0;font-size:20px;letter-spacing:-0.3px;">
            <span style="color:#F2462E;">D</span>F &nbsp;DehydratedFruits
          </h1>
          <p style="margin:4px 0 0;font-size:12px;opacity:0.85;">
            Multi-Vendor Dehydrated Fruit Marketplace
          </p>
        </div>
        <div style="padding:28px 24px;">
          <p style="margin:0 0 12px;font-size:14px;">${greeting}</p>
          <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#4A5550;">
            Use the verification code below to complete your <strong>${accountLabel} Registration</strong> on DehydratedFruits.
          </p>
          <div style="background-color:#EEE5D4;border:1px dashed #1D4A35;border-radius:8px;padding:18px;text-align:center;margin:20px 0;">
            <span style="font-size:32px;font-weight:bold;letter-spacing:8px;color:#1D4A35;font-family:monospace;">
              ${otp}
            </span>
          </div>
          <p style="margin:0 0 8px;font-size:12px;color:#4A5550;">
            This OTP is valid for <strong>10 minutes</strong>. Do not share this code with anyone.
          </p>
          <p style="margin:0;font-size:12px;color:#78827D;">
            If you did not request this registration, you can safely ignore this email.
          </p>
        </div>
      </div>
    </div>
  `;

  const textContent = `${greeting}\n\nYour DehydratedFruits ${accountLabel} registration OTP is: ${otp}\nThis code is valid for 10 minutes. Do not share it with anyone.`;

  return { htmlContent, textContent };
};

/**
 * Build branded Password Reset email HTML & text
 */
const buildPasswordResetEmailTemplate = ({ resetUrl, recipientName = '' }) => {
  const greeting = recipientName ? `Hi ${recipientName},` : 'Hello,';

  const htmlContent = `
    <div style="background-color:#EEE5D4;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#16231C;">
      <div style="max-width:520px;margin:0 auto;background-color:#FAF7F0;border:1px solid #D6C8AF;border-radius:12px;overflow:hidden;">
        <div style="background-color:#1D4A35;padding:20px 24px;color:#EEE5D4;">
          <h1 style="margin:0;font-size:20px;letter-spacing:-0.3px;">
            <span style="color:#F2462E;">D</span>F &nbsp;DehydratedFruits
          </h1>
          <p style="margin:4px 0 0;font-size:12px;opacity:0.85;">
            Account Password Recovery
          </p>
        </div>
        <div style="padding:28px 24px;">
          <p style="margin:0 0 12px;font-size:14px;">${greeting}</p>
          <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#4A5550;">
            We received a request to reset your DehydratedFruits account password. Click the button below to choose a new password.
          </p>
          <div style="text-align:center;margin:24px 0;">
            <a href="${resetUrl}" style="display:inline-block;background-color:#1D4A35;color:#EEE5D4;text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:8px;font-size:14px;">
              Reset Password
            </a>
          </div>
          <p style="margin:0 0 8px;font-size:12px;color:#4A5550;">
            This link is valid for <strong>30 minutes</strong>. If the button does not work, copy and paste this URL into your browser:
          </p>
          <p style="margin:0 0 12px;font-size:11px;color:#1D4A35;word-break:break-all;">${resetUrl}</p>
          <p style="margin:0;font-size:12px;color:#78827D;">
            If you did not request a password reset, you can safely ignore this email.
          </p>
        </div>
      </div>
    </div>
  `;

  const textContent = `${greeting}\n\nReset your DehydratedFruits password using this link (valid for 30 minutes):\n${resetUrl}\n\nIf you did not request this, please ignore this email.`;

  return { htmlContent, textContent };
};

module.exports = {
  sendEmail,
  buildOtpEmailTemplate,
  buildPasswordResetEmailTemplate,
};
