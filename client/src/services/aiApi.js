import { apiSlice } from './apiSlice';

export const aiApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getFruitAiInfo: builder.mutation({
      query: ({ fruitName, language = 'English' }) => ({
        url: '/ai/fruit-info',
        method: 'POST',
        body: { fruitName, language },
      }),
    }),
    sendAiChatMessage: builder.mutation({
      query: ({ message, history }) => ({
        url: '/ai/chat',
        method: 'POST',
        body: { message, history },
      }),
    }),
  }),
});

export const { useGetFruitAiInfoMutation, useSendAiChatMessageMutation } = aiApi;
