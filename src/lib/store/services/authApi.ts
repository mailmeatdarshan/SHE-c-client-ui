import { createApi } from "@reduxjs/toolkit/query/react";
import { createBaseQueryWithReauth } from "@/lib/store/baseQueryWithReauth";
import { disconnectClientSocket } from "@/lib/socket";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  id: number | string;
}

export type LoginResponse = AuthResponse;

export interface AuthUser {
  id: number | string;
  firstname: string;
  lastname: string;
  email: string;
  role: string;
}

export const authApi = createApi({
  reducerPath: "authApi",
  tagTypes: ["Session"],
  baseQuery: createBaseQueryWithReauth("/api/auth"),
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginCredentials>({
      query: (credentials) => ({
        url: "/auth/login",
        method: "POST",
        body: credentials,
      }),
      invalidatesTags: ["Session"],
    }),
    register: builder.mutation<AuthResponse, RegisterPayload>({
      query: (payload) => ({
        url: "/auth/register",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Session"],
    }),
    getSelf: builder.query<AuthUser, void>({
      query: () => "/auth/self",
      providesTags: ["Session"],
    }),
    refresh: builder.mutation<{ id: number | string }, void>({
      query: () => ({
        url: "/auth/refresh",
        method: "POST",
      }),
    }),
    logout: builder.mutation<{ message: string }, void>({
      query: () => ({
        url: "/auth/logout",
        method: "POST",
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } finally {
          disconnectClientSocket();
          dispatch(authApi.util.resetApiState());
        }
      },
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useGetSelfQuery,
  useRefreshMutation,
  useLogoutMutation,
} = authApi;
