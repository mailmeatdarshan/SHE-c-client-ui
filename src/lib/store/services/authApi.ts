import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { BACKEND_API_URL } from "@/lib/catalog-api";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  id: number | string;
}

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
  baseQuery: fetchBaseQuery({
    baseUrl: `${BACKEND_API_URL}/api/auth`,
    credentials: "include",
  }),
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginCredentials>({
      query: (credentials) => ({
        url: "/auth/login",
        method: "POST",
        body: credentials,
      }),
      invalidatesTags: ["Session"],
    }),
    getSelf: builder.query<AuthUser, void>({
      query: () => "/auth/self",
      providesTags: ["Session"],
    }),
  }),
});

export const { useLoginMutation, useGetSelfQuery } = authApi;
