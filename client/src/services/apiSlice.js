import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const baseUrl =
  import.meta.env.VITE_API_URL ||
  'https://dehydrated-fruit-marketplace.onrender.com/api/v1';

const rawBaseQuery = fetchBaseQuery({
  baseUrl,
  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth.token || localStorage.getItem('token');
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

const PUBLIC_AUTH_PATHS = [
  '/auth/login',
  '/auth/register',
  '/auth/seller/register',
  '/auth/send-register-otp',
  '/auth/forgot-password',
  '/auth/reset-password',
];

const baseQueryWithAuth = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);
  if (result.error && result.error.status === 401) {
    const reqUrl = typeof args === 'string' ? args : args?.url || '';
    const isPublicAuthCall = PUBLIC_AUTH_PATHS.some((path) => reqUrl.startsWith(path));
    if (!isPublicAuthCall && api.getState()?.auth?.isAuthenticated) {
      api.dispatch({ type: 'auth/logout' });
    }
  }
  return result;
};

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['User', 'Product', 'Seller', 'Order', 'Review', 'Category', 'Admin', 'Cart', 'Wishlist', 'Address', 'Payout', 'Commission'],
  endpoints: (builder) => ({
    getApiHealth: builder.query({
      query: () => '/health',
    }),
  }),
});

export const { useGetApiHealthQuery } = apiSlice;

