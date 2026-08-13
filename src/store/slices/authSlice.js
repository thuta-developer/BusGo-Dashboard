import { createSlice } from "@reduxjs/toolkit";
import {
  clearAuth,
  getAccessToken,
  getRefreshToken,
  getStoredUser,
  saveAuth,
} from "../../utils/authStorage";

const initialState = {
  user: getStoredUser(),
  accessToken: getAccessToken(),
  refreshToken: getRefreshToken(),
  isAuthenticated: Boolean(getAccessToken()),
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const payload = action.payload;

      // Handle both formats:
      // 1. { access_token, refresh_token, token_type } - direct API response
      // 2. { user, tokens: { access, refresh } } - wrapped format
      const accessToken = payload?.access_token ?? payload?.tokens?.access;
      const refreshToken = payload?.refresh_token ?? payload?.tokens?.refresh;
      const user = payload?.user ?? null;

      state.user = user;
      state.accessToken = accessToken;
      state.refreshToken = refreshToken;
      state.isAuthenticated = Boolean(accessToken);

      saveAuth({
        user,
        tokens: { access: accessToken, refresh: refreshToken },
      });
    },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      clearAuth();
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;