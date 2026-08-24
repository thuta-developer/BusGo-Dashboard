import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "../../api/baseQuery";

export const busCompanyApi = createApi({
    reducerPath: "busCompanyApi",
    baseQuery: axiosBaseQuery,
    tagTypes: ["BusCompany"],

    endpoints: (builder) => ({
        getBusCompanies: builder.query({
            query: ({ page = 1, search = "", is_active = true } = {}) => ({
                url: "/bus-companies/",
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
                        { type: "BusCompany", id: "LIST" },
                        ...items.map(({ id }) => ({ type: "BusCompany", id })),
                    ]
                    : [{ type: "BusCompany", id: "LIST" }];
            },

            keepUnusedDataFor: 600,
            staleTime: 300,

        }),
        createBusCompany: builder.mutation({
            query: (body) => ({
                url: "/bus-companies/",
                method: "POST",
                data: body,
            }),
            invalidatesTags: [{ type: "BusCompany", id: "LIST" }],
        }),
        getBusCompanyDetail: builder.query({
            query: (id) => ({
                url: `/bus-companies/${id}`,
            }),
            transformResponse: (response) => response?.data ?? response,
            providesTags: (_result, _error, id) => [{ type: "BusCompany", id }],
            keepUnusedDataFor: 600,
            staleTime: 300,
        }),
        updateBusCompany: builder.mutation({
            query: ({ id, ...body }) => ({
                url: `/bus-companies/${id}`,
                method: "PUT",
                data: body,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: "BusCompany", id },
                { type: "BusCompany", id: "LIST" },
            ],
        }),
        uploadBusCompanyLogo: builder.mutation({
            query: ({ id, file }) => {
                const formData = new FormData();
                formData.append("file", file);
                return {
                    url: `/bus-companies/${id}/logo`,
                    method: "POST",
                    data: formData,
                };
            },
            invalidatesTags: (_result, _error, { id }) => [
                { type: "BusCompany", id },
                { type: "BusCompany", id: "LIST" },
            ],
        }),

        deleteBusCompany: builder.mutation({

            query: (id) => ({
                url: `/bus-companies/${id}`,
                method: "DELETE",
            }),

            invalidatesTags: (_result, _error, id) => [
                { type: "BusCompany", id },
                { type: "BusCompany", id: "LIST" },
            ],
        })
    })
})

export const {
    useGetBusCompaniesQuery,
    useCreateBusCompanyMutation,
    useGetBusCompanyDetailQuery,
    useUpdateBusCompanyMutation,
    useUploadBusCompanyLogoMutation,
    useDeleteBusCompanyMutation,
} = busCompanyApi