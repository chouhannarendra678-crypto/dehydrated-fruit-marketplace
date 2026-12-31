import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import cartReducer, { clearCart } from './slices/cartSlice';
import wishlistReducer, { clearWishlist } from './slices/wishlistSlice';
import uiReducer from './slices/uiSlice';
import notificationReducer, { clearNotifications } from './slices/notificationSlice';
import { apiSlice } from '../services/apiSlice';

const authSessionMiddleware = (storeApi) => (next) => (action) => {
  const prevState = storeApi.getState();
  const prevUserId = prevState.auth?.user?._id || null;
  const prevToken = prevState.auth?.token || null;

  const result = next(action);

  if (action.type === 'auth/logout') {
    storeApi.dispatch(apiSlice.util.resetApiState());
    storeApi.dispatch(clearCart());
    storeApi.dispatch(clearWishlist());
    storeApi.dispatch(clearNotifications());
  } else if (action.type === 'auth/setCredentials') {
    const nextUserId = action.payload?.user?._id || null;
    const nextToken = action.payload?.token || null;
    if (prevToken !== nextToken || prevUserId !== nextUserId) {
      storeApi.dispatch(apiSlice.util.resetApiState());
    }
  }

  return result;
};

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
    ui: uiReducer,
    notifications: notificationReducer,
    [apiSlice.reducerPath]: apiSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(apiSlice.middleware, authSessionMiddleware),
  devTools: process.env.NODE_ENV !== 'production',
});

export default store;

