/**
 * Map server CartService evaluated items to the flat local cart item structure
 * expected by cartSlice, CartItem, CartSummary, and CheckoutPage.
 */
export const mapServerCartItemsToClient = (serverItems = []) => {
  if (!Array.isArray(serverItems)) return [];

  return serverItems.map((item) => {
    const product = item.product || {};
    const variant = item.variant || {};
    const seller = item.seller || {};

    return {
      serverItemId: item._id || undefined,
      productId: product._id || item.productId,
      variantId: variant._id || item.variantId || 'default',
      sellerId: seller._id || item.sellerId || 'unknown',
      sellerName: seller.storeName || item.sellerName || 'Verified Fruit Vendor',
      sellerSlug: seller.slug || item.sellerSlug || '',
      isVerified: Boolean(seller.isVerified ?? item.isVerified),
      city: seller.city || item.city || '',
      state: seller.state || item.state || '',
      name: product.name || item.name || 'Dehydrated Fruit',
      slug: product.slug || item.slug || '',
      price: item.unitPrice ?? variant.price ?? item.price ?? 0,
      mrp: item.mrp ?? variant.mrp ?? item.unitPrice ?? variant.price ?? 0,
      weight: variant.weight || item.weight || '100g',
      image: product.images?.[0]?.url || item.image || '',
      quantity: item.quantity || 1,
      stock: item.maxStock ?? variant.stock ?? item.stock ?? 50,
      isOutOfStock: Boolean(item.isOutOfStock),
    };
  });
};

/**
 * Normalize server CartService sellerGroups (or fallback local groups)
 * for SellerCartGroup & CartItem components.
 */
export const normalizeSellerGroups = (serverGroups = []) => {
  if (!Array.isArray(serverGroups)) return [];

  return serverGroups.map((group) => {
    const seller = group.seller || {};
    return {
      sellerId: seller._id || group.sellerId || 'unknown',
      sellerName: seller.storeName || group.sellerName || 'Verified Fruit Vendor',
      sellerSlug: seller.slug || group.sellerSlug || '',
      isVerified: Boolean(seller.isVerified ?? group.isVerified),
      city: seller.city || group.city || '',
      state: seller.state || group.state || '',
      items: mapServerCartItemsToClient(group.items || []),
      subtotal: group.sellerSubtotal ?? group.subtotal ?? 0,
      shippingFee: group.shippingFee ?? 0,
    };
  });
};
