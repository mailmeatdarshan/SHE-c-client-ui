import {
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import { BACKEND_API_URL } from "@/lib/catalog-api";

const SKIP_REFRESH_URLS = new Set([
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
]);

const refreshBaseQuery = fetchBaseQuery({
  baseUrl: `${BACKEND_API_URL}/api/auth`,
  credentials: "include",
});

let refreshPromise: Promise<boolean> | null = null;

function getRequestUrl(args: string | FetchArgs): string {
  return typeof args === "string" ? args : args.url;
}

export function createBaseQueryWithReauth(
  basePath: string
): BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> {
  const rawBaseQuery = fetchBaseQuery({
    baseUrl: `${BACKEND_API_URL}${basePath}`,
    credentials: "include",
  });

  return async (args, api, extraOptions) => {
    let result = await rawBaseQuery(args, api, extraOptions);
    const requestUrl = getRequestUrl(args);

    if (
      result.error?.status === 401 &&
      !SKIP_REFRESH_URLS.has(requestUrl)
    ) {
      if (!refreshPromise) {
        refreshPromise = (async () => {
          try {
            const refreshResult = await refreshBaseQuery(
              { url: "/auth/refresh", method: "POST" },
              api,
              extraOptions
            );
            return !refreshResult.error;
          } finally {
            refreshPromise = null;
          }
        })();
      }

      const refreshed = await refreshPromise;

      if (refreshed) {
        result = await rawBaseQuery(args, api, extraOptions);
      } else {
        api.dispatch({ type: "auth/clearUser" });
      }
    }

    return result;
  };
}
