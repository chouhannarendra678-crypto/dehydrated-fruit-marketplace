const Seller = require('../models/seller.model');
const { ROLES, SELLER_STATUS } = require('../constants/roles.constants');
const { errorResponse } = require('../utils/apiResponse');

const ensureSellerProfile = async (user) => {
  let seller = await Seller.findOne({ user: user._id });

  // Auto-initialize Seller profile if user registered with role SELLER but profile was not created yet
  if (!seller) {
    const storeName = user.storeName || `${user.name}'s Fruit Store`;
    const slug = await Seller.generateSlug(storeName);
    seller = await Seller.create({
      user: user._id,
      storeName,
      slug,
      status: user.sellerStatus || SELLER_STATUS.PENDING,
    });
  }

  return seller;
};

/**
 * Middleware to verify that the logged-in user is strictly a Seller and attach the Seller document
 */
const isSeller = async (req, res, next) => {
  try {
    if (!req.user) {
      return errorResponse(res, {
        statusCode: 401,
        message: 'Authentication required',
      });
    }

    if (req.user.role !== ROLES.SELLER) {
      return errorResponse(res, {
        statusCode: 403,
        message: 'Access restricted to registered sellers only',
      });
    }

    const seller = await ensureSellerProfile(req.user);
    if (!seller) {
      return errorResponse(res, {
        statusCode: 404,
        message: 'Seller profile not found. Please complete seller registration.',
      });
    }

    req.seller = seller;
    next();
  } catch (error) {
    console.error('[isSeller Middleware Error]:', error.message);
    return errorResponse(res, {
      statusCode: 500,
      message: 'Failed to verify seller authorization',
    });
  }
};

/**
 * Middleware ensuring a seller is APPROVED by an admin before performing selling actions
 * (e.g. creating/updating products, publishing stock, accepting orders)
 */
const isApprovedSeller = (req, res, next) => {
  if (!req.user || req.user.role !== ROLES.SELLER || !req.seller) {
    return errorResponse(res, {
      statusCode: 403,
      message: 'Approved seller account required',
    });
  }

  if (req.seller.status !== SELLER_STATUS.APPROVED) {
    return errorResponse(res, {
      statusCode: 403,
      message: `Your seller account is currently ${req.seller.status}. You cannot publish or sell products until an administrator approves your verification.`,
    });
  }

  next();
};

/**
 * Middleware for product update/delete routes: allows either an APPROVED Seller or an Admin
 */
const isApprovedSellerOrAdmin = async (req, res, next) => {
  if (!req.user) {
    return errorResponse(res, {
      statusCode: 401,
      message: 'Authentication required',
    });
  }

  if (req.user.role === ROLES.ADMIN) {
    req.seller = null;
    return next();
  }

  if (req.user.role !== ROLES.SELLER) {
    return errorResponse(res, {
      statusCode: 403,
      message: 'Access restricted to approved sellers or administrators',
    });
  }

  try {
    const seller = await ensureSellerProfile(req.user);
    if (!seller || seller.status !== SELLER_STATUS.APPROVED) {
      return errorResponse(res, {
        statusCode: 403,
        message: `Your seller account is currently ${seller?.status || 'PENDING'}. You cannot modify products until an administrator approves your verification.`,
      });
    }
    req.seller = seller;
    return next();
  } catch (error) {
    console.error('[isApprovedSellerOrAdmin Middleware Error]:', error.message);
    return errorResponse(res, {
      statusCode: 500,
      message: 'Failed to verify seller authorization',
    });
  }
};

module.exports = {
  isSeller,
  isApprovedSeller,
  isApprovedSellerOrAdmin,
};
