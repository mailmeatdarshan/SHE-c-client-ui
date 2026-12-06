import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { authApi, type AuthUser } from "@/lib/store/services/authApi";
import type { RootState } from "@/lib/store/store";

export interface AuthState {
  user: AuthUser | null;
  isInitialized: boolean;
}

const initialState: AuthState = {
  user: null,
  isInitialized: false,
};

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<AuthUser | null>) => {
      state.user = action.payload;
      state.isInitialized = true;
    },
    clearUser: (state) => {
      state.user = null;
      state.isInitialized = true;
    },
  },
  extraReducers: (builder) => {
    builder.addMatcher(
      authApi.endpoints.getSelf.matchFulfilled,
      (state, action) => {
        state.user = action.payload;
        state.isInitialized = true;
      }
    );
    builder.addMatcher(authApi.endpoints.getSelf.matchRejected, (state) => {
      state.user = null;
      state.isInitialized = true;
    });
    builder.addMatcher(authApi.endpoints.logout.matchFulfilled, (state) => {
      state.user = null;
      state.isInitialized = true;
    });
    builder.addMatcher(authApi.endpoints.logout.matchRejected, (state) => {
      state.user = null;
      state.isInitialized = true;
    });
  },
});

export const { setUser, clearUser } = authSlice.actions;

export const selectCurrentUser = (state: RootState) => state.auth.user;
export const selectIsAuthenticated = (state: RootState) =>
  Boolean(state.auth.user);
export const selectIsAuthInitialized = (state: RootState) =>
  state.auth.isInitialized;

export default authSlice.reducer;
