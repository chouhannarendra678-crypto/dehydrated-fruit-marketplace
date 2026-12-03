import { useDispatch, useSelector } from 'react-redux';
import { selectIsAuthenticated } from '../redux/slices/authSlice';
import { addToCart, setCartItems } from '../redux/slices/cartSlice';
import {
  toggleWishlistItem,
  removeFromWishlist,
  clearWishlist,
  setWishlistItems,
} from '../redux/slices/wishlistSlice';
import { useAddItemToCartMutation } from '../services/cartApi';
import {
  useToggleWishlistItemMutation,
  useRemoveWishlistItemMutation,
  useClearWishlistMutation,
} from '../services/wishlistApi';
import { mapServerCartItemsToClient } from '../utils/cartUtils';

/**
 * Shared cart and wishlist actions that update Redux optimistically
 * and persist directly to MongoDB when authenticated.
 */
export const useShopActions = () => {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);

  const [addItemToCart] = useAddItemToCartMutation();
  const [toggleServerWishlist] = useToggleWishlistItemMutation();
  const [removeServerWishlist] = useRemoveWishlistItemMutation();
  const [clearServerWishlist] = useClearWishlistMutation();

  const addProductToCart = async (item) => {
    dispatch(addToCart(item));

    if (
      isAuthenticated &&
      item?.productId &&
      item?.variantId &&
      item.variantId !== 'default'
    ) {
      try {
        const res = await addItemToCart({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity || 1,
        }).unwrap();

        if (res?.data?.items) {
          dispatch(setCartItems(mapServerCartItemsToClient(res.data.items)));
        }
      } catch (err) {
        console.error('Failed to save cart item to server:', err);
      }
    }
  };

  const toggleProductWishlist = async (productItem) => {
    dispatch(toggleWishlistItem(productItem));

    if (isAuthenticated && productItem?.id) {
      try {
        const res = await toggleServerWishlist(productItem.id).unwrap();
        if (Array.isArray(res?.data?.items)) {
          dispatch(setWishlistItems(res.data.items));
        }
      } catch (err) {
        console.error('Failed to sync wishlist toggle to server:', err);
      }
    }
  };

  const removeProductFromWishlist = async (productId) => {
    dispatch(removeFromWishlist(productId));

    if (isAuthenticated && productId) {
      try {
        const res = await removeServerWishlist(productId).unwrap();
        if (Array.isArray(res?.data?.items)) {
          dispatch(setWishlistItems(res.data.items));
        }
      } catch (err) {
        console.error('Failed to remove wishlist item from server:', err);
      }
    }
  };

  const clearAllWishlist = async () => {
    dispatch(clearWishlist());

    if (isAuthenticated) {
      try {
        await clearServerWishlist().unwrap();
      } catch (err) {
        console.error('Failed to clear server wishlist:', err);
      }
    }
  };

  return {
    addProductToCart,
    toggleProductWishlist,
    removeProductFromWishlist,
    clearAllWishlist,
  };
};
