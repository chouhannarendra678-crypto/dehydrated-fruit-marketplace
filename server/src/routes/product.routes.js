const express = require('express');
const {
  createProduct,
  getSellerProducts,
  updateProduct,
  deleteProduct,
  getPublicProducts,
  getProductBySlug,
  adminGetAllProducts,
  adminUpdateProductStatus,
  uploadProductImage,
  setProductOffer,
  removeProductOffer,
} = require('../controllers/product.controller');
const {
  validateProductInput,
  validateProductStatusUpdate,
} = require('../validators/product.validator');
const authenticate = require('../middleware/auth.middleware');
const { optionalAuthenticate } = require('../middleware/auth.middleware');
const authorizeRoles = require('../middleware/role.middleware');
const {
  isSeller,
  isApprovedSeller,
  isApprovedSellerOrAdmin,
} = require('../middleware/seller.middleware');
const { ROLES } = require('../constants/roles.constants');

const router = express.Router();

// Public product exploration & details (optional auth lets owner seller or admin preview pending products)
router.get('/', getPublicProducts);
router.get('/:slug', optionalAuthenticate, getProductBySlug);

// Seller endpoints (Gated by isSeller and isApprovedSeller)
router.post(
  '/',
  authenticate,
  isSeller,
  isApprovedSeller,
  validateProductInput,
  createProduct
);

router.get(
  '/seller/my-products',
  authenticate,
  isSeller,
  getSellerProducts
);

router.put(
  '/:id',
  authenticate,
  isApprovedSellerOrAdmin,
  validateProductInput,
  updateProduct
);

router.delete(
  '/:id',
  authenticate,
  isApprovedSellerOrAdmin,
  deleteProduct
);

router.put(
  '/:id/offer',
  authenticate,
  isSeller,
  isApprovedSeller,
  setProductOffer
);

router.delete(
  '/:id/offer',
  authenticate,
  isSeller,
  isApprovedSeller,
  removeProductOffer
);

router.post(
  '/upload-image',
  authenticate,
  isSeller,
  uploadProductImage
);

// Admin moderation endpoints
router.get(
  '/admin/all',
  authenticate,
  authorizeRoles(ROLES.ADMIN),
  adminGetAllProducts
);

router.patch(
  '/admin/:id/status',
  authenticate,
  authorizeRoles(ROLES.ADMIN),
  validateProductStatusUpdate,
  adminUpdateProductStatus
);

module.exports = router;
