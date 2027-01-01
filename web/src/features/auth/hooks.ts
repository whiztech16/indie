import { useAuth } from "@clerk/react";
import { loadAccount } from "../../lib/query-cache";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, useApi } from "../../lib/api";

export type Me = {
  id: string;
  email: string;
  onboardingStep: number;
  onboardingComplete: boolean;
};

export function useMe() {
  const api = useApi();
  const client = useQueryClient();
  const { isLoaded, userId } = useAuth();

  return useQuery({
    queryKey: ["me", userId],
    queryFn: () => loadAccount(client, userId!, () => api("/auth/me?include=artist")),
    enabled: isLoaded && Boolean(userId),
    staleTime: 5 * 60_000,
    retry: (failures, error) => {
      if (error instanceof ApiError && error.status < 500) return false;
      return failures < 2;
    },
  });
}
