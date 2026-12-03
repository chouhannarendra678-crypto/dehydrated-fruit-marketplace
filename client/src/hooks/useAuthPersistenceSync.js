import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectCurrentUser, selectIsAuthenticated } from '../redux/slices/authSlice';
import { selectCartItems, setCartItems } from '../redux/slices/cartSlice';
import { selectWishlistItems, setWishlistItems } from '../redux/slices/wishlistSlice';
import { useLazyGetCartQuery, useSyncGuestCartMutation } from '../services/cartApi';
import {
  useLazyGetWishlistQuery,
  useSyncGuestWishlistMutation,
} from '../services/wishlistApi';
import { mapServerCartItemsToClient } from '../utils/cartUtils';

/**
 * Hydrates saved Cart and Wishlist from MongoDB whenever a customer signs in
 * or reloads an authenticated session, and merges any guest items added prior to login.
 */
export const useAuthPersistenceSync = () => {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const currentUser = useSelector(selectCurrentUser);
  const cartItems = useSelector(selectCartItems);
  const wishlistItems = useSelector(selectWishlistItems);

  const [triggerGetCart] = useLazyGetCartQuery();
  const [syncGuestCart] = useSyncGuestCartMutation();
  const [triggerGetWishlist] = useLazyGetWishlistQuery();
  const [syncGuestWishlist] = useSyncGuestWishlistMutation();

  const wasAuthenticatedRef = useRef(isAuthenticated);
  const syncedSessionKeyRef = useRef(null);
  const cartItemsRef = useRef(cartItems);
  const wishlistItemsRef = useRef(wishlistItems);

  cartItemsRef.current = cartItems;
  wishlistItemsRef.current = wishlistItems;

  useEffect(() => {
    if (!isAuthenticated) {
      wasAuthenticatedRef.current = false;
      syncedSessionKeyRef.current = null;
      return;
    }

    const userId = currentUser?._id;
    if (!userId) return;

    const transitioningFromGuest = !wasAuthenticatedRef.current;
    wasAuthenticatedRef.current = true;

    if (syncedSessionKeyRef.current === userId) {
      return;
    }
    syncedSessionKeyRef.current = userId;

    const guestCart = transitioningFromGuest ? [...cartItemsRef.current] : [];
    const guestWishlistIds = transitioningFromGuest
      ? wishlistItemsRef.current.map((item) => item?.id).filter(Boolean)
      : [];

    const hydrateCart = async () => {
      try {
        const res =
          guestCart.length > 0
            ? await syncGuestCart(guestCart).unwrap()
            : await triggerGetCart(undefined, false).unwrap();

        if (Array.isArray(res?.data?.items)) {
          dispatch(setCartItems(mapServerCartItemsToClient(res.data.items)));
        }
      } catch (err) {
        console.error('Cart hydration failed:', err);
      }
    };

    const hydrateWishlist = async () => {
      try {
        const res =
          guestWishlistIds.length > 0
            ? await syncGuestWishlist(guestWishlistIds).unwrap()
            : await triggerGetWishlist(undefined, false).unwrap();

        if (Array.isArray(res?.data?.items)) {
          dispatch(setWishlistItems(res.data.items));
        }
      } catch (err) {
        console.error('Wishlist hydration failed:', err);
      }
    };

    hydrateCart();
    hydrateWishlist();
  }, [
    isAuthenticated,
    currentUser?._id,
    dispatch,
    syncGuestCart,
    syncGuestWishlist,
    triggerGetCart,
    triggerGetWishlist,
  ]);
};
