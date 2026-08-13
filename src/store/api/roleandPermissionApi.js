import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "../../api/baseQuery";

export const roleandPermissionApi = createApi({
  reducerPath: "roleandPermissionApi",
  baseQuery: axiosBaseQuery,
  tagTypes: ["Role", "Permission"],
  endpoints: (builder) => ({
    // ===== Roles =====
    getRoles: builder.query({
      query: ({ page = 1, search = "" } = {}) => ({
        url: "/roles/",
        params: {
          page,
          ...(search ? { search } : {}),
        },
      }),
      serializeQueryArgs: ({ queryArgs, endpointName }) => {
        const { page = 1, search = "" } = queryArgs || {};
        return `${endpointName}-${page}-${search}`;
      },

      providesTags: (result) => {
        const items = result?.data?.items ?? result?.items ?? result ?? [];
        return items.length
          ? [
            { type: "Role", id: "LIST" },
            ...items.map(({ id }) => ({ type: "Role", id })),
          ]
          : [{ type: "Role", id: "LIST" }];
      },
      keepUnusedDataFor: 600,
      staleTime: 300,
    }),
    getRoleDetail: builder.query({
      query: (id) => ({
        url: `/roles/${id}`,
      }),
      transformResponse: (response) => response?.data ?? response,
      providesTags: (_result, _error, id) => [{ type: "Role", id }],
      keepUnusedDataFor: 600,
      staleTime: 300,
    }),
    createRole: builder.mutation({
      query: (body) => ({
        url: "/roles/",
        method: "POST",
        data: body,
      }),
      invalidatesTags: [{ type: "Role", id: "LIST" }],
    }),
    updateRole: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/roles/${id}`,
        method: "PUT",
        data: body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Role", id },
        { type: "Role", id: "LIST" },
      ],
    }),
    deleteRole: builder.mutation({
      query: (id) => ({
        url: `/roles/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Role", id },
        { type: "Role", id: "LIST" },
      ],
    }),
    assignPermissionsToRole: builder.mutation({
      query: ({ role_id, permission_ids }) => ({
        url: `/roles/${role_id}/permissions`,
        method: "PUT",
        data: { permission_ids },
      }),
      invalidatesTags: (_result, _error, { role_id }) => [
        { type: "Role", id: role_id },
        { type: "Role", id: "LIST" },
      ],
    }),

    // ===== Permissions =====
    getPermissions: builder.query({
      query: ({ page = 1, search = "" } = {}) => ({
        url: "/permissions/",
        params: {
          page,
          ...(search ? { search } : {}),
        },
      }),
      serializeQueryArgs: ({ queryArgs, endpointName }) => {
        const { page = 1, search = "" } = queryArgs || {};
        return `${endpointName}-${page}-${search}`;
      },
      providesTags: (result) => {
        const items = result?.data?.items ?? result?.items ?? result ?? [];
        return items.length
          ? [
            { type: "Permission", id: "LIST" },
            ...items.map(({ id }) => ({ type: "Permission", id })),
          ]
          : [{ type: "Permission", id: "LIST" }];
      },
      keepUnusedDataFor: 600,
      staleTime: 300,
    }),

    // ===== User Roles =====
    assignRolesToUser: builder.mutation({
      query: ({ user_id, role_ids }) => ({
        url: `/roles/users/${user_id}/assign-roles/`,
        method: "POST",
        data: role_ids,
      }),
      invalidatesTags: [{ type: "Role", id: "LIST" }],
    }),
  }),
});

export const {
  useGetRolesQuery,
  useGetRoleDetailQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
  useAssignPermissionsToRoleMutation,
  useGetPermissionsQuery,
  useAssignRolesToUserMutation,
} = roleandPermissionApi;