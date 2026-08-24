import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "../../api/baseQuery";

export const routeApi = createApi({
    reducerPath: "routeApi",
    baseQuery: axiosBaseQuery,
    tagTypes: ["Route"],

    endpoints: (builder) => ({
        getRoutes: builder.query({
            query: ({ page = 1, search = "", is_active = true } = {}) => ({
                url: "/routes/",
                params: {
                    page,
                    ...(search ? { search } : {}),
                    is_active: Boolean(is_active),
                },
            }),

            serializeQueryArgs: ({ queryArgs }) => {
                const { page = 1, search = "", is_active = true } = queryArgs || {};
                return `${page}-${search}-${Boolean(is_active)}`;
            },

            providesTags: (result) => {
                const items = result?.data?.items ?? result?.items ?? [];
                return items.length
                    ? [
                        { type: "Route", id: "LIST" },
                        ...items.map(({ id }) => ({ type: "Route", id })),
                    ]
                    : [{ type: "Route", id: "LIST" }];
            },

            keepUnusedDataFor: 600,
            staleTime: 300,

        }),
        createRoute: builder.mutation({
            query: (body) => ({
                url: "/routes/",
                method: "POST",
                data: body,
            }),
            invalidatesTags: [{ type: "Route", id: "LIST" }],
        }),
        getRouteDetail: builder.query({
            query: (id) => ({
                url: `/routes/${id}`,
            }),
            transformResponse: (response) => response?.data ?? response,
            providesTags: (_result, _error, id) => [{ type: "Route", id }],
            keepUnusedDataFor: 600,
            staleTime: 300,
        }),
        updateRoute: builder.mutation({
            query: ({ id, ...body }) => ({
                url: `/routes/${id}`,
                method: "PUT",
                data: body,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: "Route", id },
                { type: "Route", id: "LIST" },
            ],
        }),
        deleteRoute: builder.mutation({

            query: (id) => ({
                url: `/routes/${id}`,
                method: "DELETE",
            }),

            invalidatesTags: (_result, _error, id) => [
                { type: "Route", id },
                { type: "Route", id: "LIST" },
            ],
        }),


        getOriginList: builder.query({
            query: () => ({
                url: "/routes/cities/origins/",
            }),
        }),
        getDestinationList: builder.query({
            query: () => ({
                url: "routes/cities/destinations/",
            }),
        })
    })
})

export const {
    useGetRoutesQuery,
    useCreateRouteMutation,
    useGetRouteDetailQuery,
    useUpdateRouteMutation,
    useDeleteRouteMutation,
    useGetOriginListQuery,
    useGetDestinationListQuery
} = routeApi