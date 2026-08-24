import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "../../api/baseQuery";

export const tripApi = createApi({
    reducerPath: "tripApi",
    baseQuery: axiosBaseQuery,
    tagTypes: ["Trip", "TripSeat"],

    endpoints: (builder) => ({
        getTrips: builder.query({
            query: ({ page = 1, search = "", origin = "", destination = "", travel_date = "", user_type = "", include_bookable_only = false } = {}) => ({
                url: "/trips/",
                params: {
                    page,
                    ...(search ? { search } : {}),
                    ...(origin ? { origin } : {}),
                    ...(destination ? { destination } : {}),
                    ...(travel_date ? { travel_date } : {}),
                    ...(user_type ? { user_type } : {}),
                    include_bookable_only: Boolean(include_bookable_only),
                },
            }),
            providesTags: (result) => {
                const items = result?.data?.items ?? result?.items ?? [];
                return items.length
                    ? [
                        { type: "Trip", id: "LIST" },
                        ...items.map(({ id }) => ({ type: "Trip", id })),
                    ]
                    : [{ type: "Trip", id: "LIST" }];
            },
        }),
        createTrip: builder.mutation({
            query: (body) => ({
                url: "/trips/",
                method: "POST",
                data: body,
            }),
            invalidatesTags: [{ type: "Trip", id: "LIST" }],
        }),
        getTripDetail: builder.query({
            query: (id) => ({
                url: `/trips/${id}`,
            }),
            transformResponse: (response) => response?.data ?? response,
            providesTags: (_result, _error, id) => [{ type: "Trip", id }],
            keepUnusedDataFor: 600,
            staleTime: 300,
        }),
        updateTrip: builder.mutation({
            query: ({ id, ...body }) => ({
                url: `/trips/${id}`,
                method: "PUT",
                data: body,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: "Trip", id },
                { type: "Trip", id: "LIST" },
            ],
        }),
        deleteTrip: builder.mutation({

            query: (id) => ({
                url: `/trips/${id}`,
                method: "DELETE",
            }),

            invalidatesTags: (_result, _error, id) => [
                { type: "Trip", id },
                { type: "Trip", id: "LIST" },
            ],
        }),

        tripSeatList: builder.query({
            query: ({ id, user_type = "", status = "", travel_date = "" }) => ({
                url: `/trips/${id}/seats`,
                params: {
                    ...(user_type ? { user_type } : {}),
                    ...(status ? { status } : {}),
                    ...(travel_date ? { travel_date } : {}),
                },
            }),

            providesTags: (_result, _error, args) => [
                { type: "TripSeat", id: args?.id ?? "LIST" },
            ],
        }),
        tripSeatHold: builder.mutation({
            query: ({ id, ...body }) => ({
                url: `/trips/${id}/seats/bulk/hold`,
                method: "POST",
                data: body,
            }),
            invalidatesTags: (_result, _error, args) => [
                { type: "TripSeat", id: args?.id },
                { type: "Trip", id: "LIST" },
            ],
        }),

        tripSeatRelease: builder.mutation({
            query: ({ id, ...body }) => ({
                url: `/trips/${id}/seats/bulk/release`,
                method: "POST",
                data: body,
            }),
            invalidatesTags: (_result, _error, args) => [
                { type: "TripSeat", id: args?.id },
                { type: "Trip", id: "LIST" },
            ],
        })
    })
})

export const {
    useGetTripsQuery,
    useCreateTripMutation,
    useGetTripDetailQuery,
    useUpdateTripMutation,
    useDeleteTripMutation,
    useTripSeatListQuery,
    useTripSeatHoldMutation,
    useTripSeatReleaseMutation
} = tripApi