"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "../api";
import { API_ROUTES } from "../constants";
import type { AnalyticsResponse } from "../types";

export function useGetAdminAnalytics() {
  return useQuery({
    queryKey: ["admin", "analytics"],
    queryFn: async (): Promise<AnalyticsResponse> =>
      api.get(API_ROUTES.analytics).then((response) => response.data as AnalyticsResponse),
    staleTime: 60_000,
  });
}
