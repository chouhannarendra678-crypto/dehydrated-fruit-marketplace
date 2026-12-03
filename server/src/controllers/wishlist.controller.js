const wishlistService = require('../services/wishlist.service');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse } = require('../utils/apiResponse');

/**
 * Get authenticated user's wishlist
 */
const getWishlist = asyncHandler(async (req, res) => {
  const data = await wishlistService.getWishlist(req.user._id);
  return successResponse(res, {
    statusCode: 200,
    message: 'Wishlist retrieved successfully',
    data,
  });
});

/**
 * Toggle a product in authenticated user's wishlist
 */
const toggleWishlistItem = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const data = await wishlistService.toggleItem(req.user._id, productId);
  return successResponse(res, {
    statusCode: 200,
    message: data.added ? 'Added to wishlist' : 'Removed from wishlist',
    data,
  });
});

/**
 * Remove a product from authenticated user's wishlist
 */
const removeWishlistItem = asyncHandler(async (req, res) => {
  const data = await wishlistService.removeItem(req.user._id, req.params.productId);
  return successResponse(res, {
    statusCode: 200,
    message: 'Removed from wishlist',
    data,
  });
});

/**
 * Clear authenticated user's wishlist
 */
const clearWishlist = asyncHandler(async (req, res) => {
  const data = await wishlistService.clearWishlist(req.user._id);
  return successResponse(res, {
    statusCode: 200,
    message: 'Wishlist cleared successfully',
    data,
  });
});

/**
 * Merge guest wishlist product IDs into DB wishlist upon sign-in
 */
const syncGuestWishlist = asyncHandler(async (req, res) => {
  const { productIds } = req.body;
  const data = await wishlistService.syncGuestWishlist(req.user._id, productIds);
  return successResponse(res, {
    statusCode: 200,
    message: 'Guest wishlist synced successfully',
    data,
  });
});

module.exports = {
  getWishlist,
  toggleWishlistItem,
  removeWishlistItem,
  clearWishlist,
  syncGuestWishlist,
};
