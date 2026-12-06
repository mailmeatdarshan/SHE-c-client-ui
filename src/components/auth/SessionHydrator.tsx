"use client";

import { useGetSelfQuery } from "@/lib/store/services/authApi";

export function SessionHydrator() {
  useGetSelfQuery();
  return null;
}
