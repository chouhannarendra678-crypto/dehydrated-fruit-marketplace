const mongoose = require('mongoose');
const Wishlist = require('../models/wishlist.model');
const Product = require('../models/product.model');
const ProductVariant = require('../models/productVariant.model');
const { PRODUCT_STATUS } = require('../constants/roles.constants');

class WishlistService {
  /**
   * Load or create a user's persistent wishlist document.
   */
  async getOrCreateWishlist(userId) {
    let wishlist = await Wishlist.findOne({ user: userId });
    if (!wishlist) {
      wishlist = await Wishlist.create({ user: userId, products: [] });
    }
    return wishlist;
  }

  /**
   * Format saved product ObjectIds into storefront-ready wishlist items
   * with live product price, default variant, seller info, and image.
   */
  async formatWishlistItems(productIds = []) {
    if (!Array.isArray(productIds) || productIds.length === 0) {
      return [];
    }

    const products = await Product.find({
      _id: { $in: productIds },
      status: PRODUCT_STATUS.APPROVED,
    }).populate('seller', 'storeName slug isVerified');

    if (products.length === 0) {
      return [];
    }

    const variants = await ProductVariant.find({
      product: { $in: products.map((p) => p._id) },
    });

    const variantsByProduct = new Map();
    for (const variant of variants) {
      const key = variant.product.toString();
      if (!variantsByProduct.has(key)) {
        variantsByProduct.set(key, []);
      }
      variantsByProduct.get(key).push(variant);
    }

    const productMap = new Map(products.map((p) => [p._id.toString(), p]));
    const formatted = [];

    for (const rawId of productIds) {
      const id = rawId.toString();
      const product = productMap.get(id);
      if (!product) continue;

      const productVariants = variantsByProduct.get(id) || [];
      const defaultVariant =
        productVariants.find((v) => v.isDefault) || productVariants[0] || null;
      const seller = product.seller || {};

      formatted.push({
        id,
        name: product.name,
        slug: product.slug,
        price: defaultVariant?.price ?? product.minPrice ?? 0,
        weight: defaultVariant?.weight || '100g',
        variantId: defaultVariant?._id ? defaultVariant._id.toString() : 'default',
        sellerId: seller._id ? seller._id.toString() : 'unknown',
        sellerName: seller.storeName || 'Verified Orchard',
        image: product.images?.[0]?.url || '',
        stock: defaultVariant?.stock ?? product.totalStock ?? 0,
      });
    }

    return formatted;
  }

  /**
   * Retrieve logged-in customer's wishlist.
   */
  async getWishlist(userId) {
    const wishlist = await this.getOrCreateWishlist(userId);
    const items = await this.formatWishlistItems(wishlist.products);
    return { items };
  }

  /**
   * Toggle a product in customer's wishlist.
   */
  async toggleItem(userId, productId) {
    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      const error = new Error('Invalid product ID');
      error.statusCode = 400;
      throw error;
    }

    const wishlist = await this.getOrCreateWishlist(userId);
    const targetId = productId.toString();
    const existingIndex = wishlist.products.findIndex(
      (id) => id.toString() === targetId
    );

    let added = false;
    if (existingIndex > -1) {
      wishlist.products.splice(existingIndex, 1);
    } else {
      const product = await Product.findOne({
        _id: productId,
        status: PRODUCT_STATUS.APPROVED,
      });
      if (!product) {
        const error = new Error('Product not found or unavailable');
        error.statusCode = 404;
        throw error;
      }
      wishlist.products.push(product._id);
      added = true;
    }

    await wishlist.save();
    const items = await this.formatWishlistItems(wishlist.products);
    return { added, items };
  }

  /**
   * Remove a specific product from customer's wishlist.
   */
  async removeItem(userId, productId) {
    const wishlist = await this.getOrCreateWishlist(userId);
    if (productId) {
      wishlist.products = wishlist.products.filter(
        (id) => id.toString() !== productId.toString()
      );
      await wishlist.save();
    }
    const items = await this.formatWishlistItems(wishlist.products);
    return { items };
  }

  /**
   * Clear customer's wishlist.
   */
  async clearWishlist(userId) {
    const wishlist = await this.getOrCreateWishlist(userId);
    wishlist.products = [];
    await wishlist.save();
    return { items: [] };
  }

  /**
   * Merge guest-liked product IDs into customer's DB wishlist upon login.
   */
  async syncGuestWishlist(userId, productIds = []) {
    const wishlist = await this.getOrCreateWishlist(userId);
    const validIds = [
      ...new Set(
        (Array.isArray(productIds) ? productIds : [])
          .filter((id) => mongoose.Types.ObjectId.isValid(id))
          .map((id) => id.toString())
      ),
    ];

    if (validIds.length > 0) {
      const approvedProducts = await Product.find({
        _id: { $in: validIds },
        status: PRODUCT_STATUS.APPROVED,
      }).select('_id');

      const approvedSet = new Set(approvedProducts.map((p) => p._id.toString()));
      const existingSet = new Set(wishlist.products.map((id) => id.toString()));

      for (const id of validIds) {
        if (approvedSet.has(id) && !existingSet.has(id)) {
          wishlist.products.push(id);
          existingSet.add(id);
        }
      }

      await wishlist.save();
    }

    const items = await this.formatWishlistItems(wishlist.products);
    return { items };
  }
}

module.exports = new WishlistService();
