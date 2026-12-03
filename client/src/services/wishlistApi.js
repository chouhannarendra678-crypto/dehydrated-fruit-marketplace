import { apiSlice } from './apiSlice';

export const wishlistApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getWishlist: builder.query({
      query: () => '/wishlist',
      providesTags: ['Wishlist'],
    }),

    toggleWishlistItem: builder.mutation({
      query: (productId) => ({
        url: '/wishlist/toggle',
        method: 'POST',
        body: { productId },
      }),
      invalidatesTags: ['Wishlist'],
    }),

    removeWishlistItem: builder.mutation({
      query: (productId) => ({
        url: `/wishlist/${productId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Wishlist'],
    }),

    clearWishlist: builder.mutation({
      query: () => ({
        url: '/wishlist',
        method: 'DELETE',
      }),
      invalidatesTags: ['Wishlist'],
    }),

    syncGuestWishlist: builder.mutation({
      query: (productIds) => ({
        url: '/wishlist/sync',
        method: 'POST',
        body: { productIds },
      }),
      invalidatesTags: ['Wishlist'],
    }),
  }),
});

export const {
  useGetWishlistQuery,
  useLazyGetWishlistQuery,
  useToggleWishlistItemMutation,
  useRemoveWishlistItemMutation,
  useClearWishlistMutation,
  useSyncGuestWishlistMutation,
} = wishlistApi;
