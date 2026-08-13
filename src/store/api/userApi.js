import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "../../api/baseQuery";

export const userApi = createApi({
  reducerPath: "userApi",
  baseQuery: axiosBaseQuery,
  tagTypes: ["User"],
  endpoints: (builder) => ({
    getUsers: builder.query({
      query: ({ page = 1, search = "", account_type } = {}) => ({
        url: "/users/",
        params: {
          page,
          ...(search ? { search } : {}),
          ...(account_type ? { account_type } : {}),
        },
      }),

      serializeQueryArgs: ({ queryArgs }) => {
        const { page = 1, search = "", account_type = "" } = queryArgs || {};
        return `${page}-${search}-${account_type}`;
      },

      providesTags: (result) => {
        const items = result?.data?.items ?? result?.items ?? [];
        return items.length
          ? [
            { type: "User", id: "LIST" },
            ...items.map(({ id }) => ({ type: "User", id })),
          ]
          : [{ type: "User", id: "LIST" }];
      },

      keepUnusedDataFor: 600,
      staleTime: 300,
    }),
    getUserDetail: builder.query({
      query: (id) => ({
        url: `/users/${id}`,
      }),
      transformResponse: (response) => response?.data ?? response,
      providesTags: (_result, _error, id) => [{ type: "User", id }],
      keepUnusedDataFor: 600,
      staleTime: 300,
    }),
    createUser: builder.mutation({
      query: (body) => ({
        url: "/users/",
        method: "POST",
        data: body,
      }),
      invalidatesTags: [{ type: "User", id: "LIST" }],
    }),
    createStaffUser: builder.mutation({
      query: (body) => ({
        url: "/users/staff/accounts",
        method: "POST",
        data: body,
      }),
      invalidatesTags: [{ type: "User", id: "LIST" }],
    }),
    updateUser: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/users/${id}`,
        method: "PUT",
        data: body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "User", id },
        { type: "User", id: "LIST" },
      ],
    }),
    assignUserRoles: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/users/${id}/roles`,
        method: "PUT",
        data: body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "User", id },
        { type: "User", id: "LIST" },
      ],
    }),
    deleteUser: builder.mutation({
      query: (id) => ({
        url: `/users/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "User", id },
        { type: "User", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetUserDetailQuery,
  useCreateUserMutation,
  useCreateStaffUserMutation,
  useUpdateUserMutation,
  useAssignUserRolesMutation,
  useDeleteUserMutation,
} = userApi;