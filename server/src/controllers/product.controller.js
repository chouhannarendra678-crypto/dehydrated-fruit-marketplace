const productService = require('../services/product.service');
const { uploadToCloudinary } = require('../utils/cloudinary');
const { successResponse } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(
    req.seller._id,
    req.seller.storeName,
    req.body
  );

  return successResponse(res, {
    statusCode: 201,
    message: 'Product submitted successfully and is pending admin approval',
    data: { product },
  });
});

const getSellerProducts = asyncHandler(async (req, res) => {
  const result = await productService.getSellerProducts(req.seller._id, req.query);

  return successResponse(res, {
    statusCode: 200,
    message: 'Seller products retrieved successfully',
    data: result,
  });
});

const updateProduct = asyncHandler(async (req, res) => {
  const isAdmin = req.user.role === 'ADMIN';
  const product = await productService.updateProduct(
    req.params.id,
    req.seller ? req.seller._id : null,
    req.body,
    isAdmin
  );

  return successResponse(res, {
    statusCode: 200,
    message: 'Product updated successfully',
    data: { product },
  });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const isAdmin = req.user.role === 'ADMIN';
  const result = await productService.deleteProduct(
    req.params.id,
    req.seller ? req.seller._id : null,
    isAdmin
  );

  return successResponse(res, {
    statusCode: 200,
    message: result.message,
    data: {},
  });
});

const getPublicProducts = asyncHandler(async (req, res) => {
  const result = await productService.getPublicProducts(req.query);

  return successResponse(res, {
    statusCode: 200,
    message: 'Marketplace products retrieved successfully',
    data: result,
  });
});

const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await productService.getProductBySlug(req.params.slug, req.user);

  return successResponse(res, {
    statusCode: 200,
    message: 'Product details retrieved successfully',
    data: { product },
  });
});

const adminGetAllProducts = asyncHandler(async (req, res) => {
  const result = await productService.adminGetAllProducts(req.query);

  return successResponse(res, {
    statusCode: 200,
    message: 'All products retrieved for admin',
    data: result,
  });
});

const adminUpdateProductStatus = asyncHandler(async (req, res) => {
  const product = await productService.adminUpdateProductStatus(req.params.id, req.body);

  return successResponse(res, {
    statusCode: 200,
    message: `Product status updated to ${product.status}`,
    data: { product },
  });
});

const uploadProductImage = asyncHandler(async (req, res) => {
  const { image } = req.body;
  if (!image) {
    return res.status(400).json({ success: false, message: 'Image payload is required' });
  }

  const result = await uploadToCloudinary(image, 'dehydrated-fruits/products');

  return successResponse(res, {
    statusCode: 200,
    message: 'Image uploaded to Cloudinary successfully',
    data: result,
  });
});

const setProductOffer = asyncHandler(async (req, res) => {
  const Product = require('../models/product.model');
  const { id } = req.params;
  const { discountPercent, durationHours, endAt, title } = req.body;

  const product = await Product.findOne({ _id: id, seller: req.seller._id });
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found for this seller' });
  }

  const parsedDiscount = Number(discountPercent);
  if (!parsedDiscount || parsedDiscount <= 0 || parsedDiscount > 90) {
    return res.status(400).json({
      success: false,
      message: 'Discount percentage must be between 1 and 90',
    });
  }

  let computedEndAt = null;
  if (endAt) {
    computedEndAt = new Date(endAt);
  } else if (durationHours && Number(durationHours) > 0) {
    computedEndAt = new Date(Date.now() + Number(durationHours) * 60 * 60 * 1000);
  }

  if (!computedEndAt || isNaN(computedEndAt.getTime()) || computedEndAt <= new Date()) {
    return res.status(400).json({
      success: false,
      message: 'A valid future offer end time or duration is required',
    });
  }

  product.offer = {
    title: typeof title === 'string' ? title.trim().slice(0, 80) : '',
    discountPercent: Math.round(parsedDiscount),
    startAt: new Date(),
    endAt: computedEndAt,
  };

  await product.save();

  return successResponse(res, {
    statusCode: 200,
    message: 'Offer applied to product successfully',
    data: { product },
  });
});

const removeProductOffer = asyncHandler(async (req, res) => {
  const Product = require('../models/product.model');
  const { id } = req.params;

  const product = await Product.findOne({ _id: id, seller: req.seller._id });
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found for this seller' });
  }

  product.offer = {
    title: '',
    discountPercent: 0,
    startAt: null,
    endAt: null,
  };

  await product.save();

  return successResponse(res, {
    statusCode: 200,
    message: 'Offer removed from product successfully',
    data: { product },
  });
});

module.exports = {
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
};
