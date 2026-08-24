import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "../../api/baseQuery";

export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: axiosBaseQuery,
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: "/auth/login",
        method: "POST",
        data: credentials,
      }),
    }),
    logout: builder.mutation({
      query: (refreshToken) => ({
        url: "/auth/logout",
        method: "POST",
        data: { refresh: refreshToken },
      }),
    }),
    profile: builder.query({
      query: () => ({
        url: "/auth/me",
        method: "GET",
      }),
    })
  }),
});

export const { useLoginMutation, useLogoutMutation, useProfileQuery } = authApi;
