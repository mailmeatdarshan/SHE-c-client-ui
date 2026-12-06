"use client";

import { useEffect } from "react";
import { selectIsAuthenticated } from "@/lib/store/features/auth/authSlice";
import { useAppSelector } from "@/lib/store/hooks";
import {
  useGetSelfQuery,
  useRefreshMutation,
} from "@/lib/store/services/authApi";

// Refresh proactively 1 minute before the 15-minute accessToken expires
const PROACTIVE_REFRESH_INTERVAL_MS = 14 * 60 * 1000;

export function SessionHydrator() {
  useGetSelfQuery(undefined, {
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });

  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const [refresh] = useRefreshMutation();

  useEffect(() => {
    if (!isAuthenticated) return;

    const timer = window.setInterval(() => {
      refresh();
    }, PROACTIVE_REFRESH_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isAuthenticated, refresh]);

  return null;
}
