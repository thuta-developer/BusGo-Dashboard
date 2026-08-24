import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "../../api/baseQuery";

export const busApi = createApi({
    reducerPath: "busApi",
    baseQuery: axiosBaseQuery,
    tagTypes: ["Bus"],

    endpoints: (builder) => ({
        getBuses: builder.query({
            query: ({ page = 1, search = "", is_active = true } = {}) => ({
                url: "/buses/",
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
                        { type: "Bus", id: "LIST" },
                        ...items.map(({ id }) => ({ type: "Bus", id })),
                    ]
                    : [{ type: "Bus", id: "LIST" }];
            },

            keepUnusedDataFor: 600,
            staleTime: 300,

        }),
        createBus: builder.mutation({
            query: (body) => ({
                url: "/buses/",
                method: "POST",
                data: body,
            }),
            invalidatesTags: [{ type: "Bus", id: "LIST" }],
        }),
        getBusDetail: builder.query({
            query: (id) => ({
                url: `/buses/${id}`,
            }),
            transformResponse: (response) => response?.data ?? response,
            providesTags: (_result, _error, id) => [{ type: "Bus", id }],
            keepUnusedDataFor: 600,
            staleTime: 300,
        }),
        updateBus: builder.mutation({
            query: ({ id, ...body }) => ({
                url: `/buses/${id}`,
                method: "PUT",
                data: body,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: "Bus", id },
                { type: "Bus", id: "LIST" },
            ],
        }),
        uploadBusImage: builder.mutation({
            query: ({ id, file }) => {
                const formData = new FormData();
                formData.append("file", file);
                return {
                    url: `/buses/${id}/image`,
                    method: "POST",
                    data: formData,
                };
            },

            invalidatesTags: (_result, _error, { id }) => [
                { type: "Bus", id },
                { type: "Bus", id: "LIST" },
            ],
        }),
        deleteBus: builder.mutation({
            query: (id) => ({
                url: `/buses/${id}`,
                method: "DELETE",
            }),

            invalidatesTags: (_result, _error, id) => [
                { type: "Bus", id },
                { type: "Bus", id: "LIST" },
            ],
        }),
        generateSeat: builder.mutation({
            query: ({ id, ...body }) => ({
                url: `/buses/${id}/generate-seats`,
                method: "POST",
                data: body,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: "Bus", id },
                { type: "Bus", id: "LIST" },
            ],
        }),

        busSeatList: builder.query({
            query: (id) => ({
                url: `/buses/${id}/seats`,
            }),
            transformResponse: (response) => response?.data ?? response,
            providesTags: (_result, _error, id) => [{ type: "Bus", id }],
            keepUnusedDataFor: 600,
            staleTime: 300,
        }),
    })
})

export const {
    useGetBusesQuery,
    useCreateBusMutation,
    useGetBusDetailQuery,
    useUpdateBusMutation,
    useUploadBusImageMutation,
    useDeleteBusMutation,
    useGenerateSeatMutation,
    useBusSeatListQuery
} = busApi