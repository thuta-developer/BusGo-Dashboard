import { configureStore } from "@reduxjs/toolkit";
import { authApi } from "./api/authApi";
import authReducer from "./slices/authSlice";
import { userApi } from "./api/userApi";
import { roleandPermissionApi } from "./api/roleandPermissionApi";
import { busCompanyApi } from "./api/BusCompanyApi";
import { busApi } from "./api/BusApi";
import { routeApi } from "./api/RouteApi";
import { tripApi } from "./api/TripApi";


export const store = configureStore({
  reducer: {
    auth: authReducer,
    [authApi.reducerPath]: authApi.reducer,
    [userApi.reducerPath]: userApi.reducer,
    [roleandPermissionApi.reducerPath]: roleandPermissionApi.reducer,
    [busCompanyApi.reducerPath]: busCompanyApi.reducer,
    [busApi.reducerPath]: busApi.reducer,
    [routeApi.reducerPath]: routeApi.reducer,
    [tripApi.reducerPath]: tripApi.reducer

  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(authApi.middleware)
      .concat(userApi.middleware)
      .concat(roleandPermissionApi.middleware)
      .concat(busCompanyApi.middleware)
      .concat(busApi.middleware)
      .concat(routeApi.middleware)
      .concat(tripApi.middleware),
});
