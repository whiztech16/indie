import { useAuth } from "@clerk/react";
import { useQuery } from "@tanstack/react-query";
import { useApi } from "../../lib/api";

export type Me = {
  id: string;
  email: string;
  onboardingStep: number;
  onboardingComplete: boolean;
};

export function useMe() {
  const api = useApi();
  const { isLoaded, userId } = useAuth();

  return useQuery({
    queryKey: ["me", userId],
    queryFn: () => api<Me>("/auth/me"),
    enabled: isLoaded && Boolean(userId),
    staleTime: 5 * 60_000,
    retry: 1,
  });
}
