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
  const { userId } = useAuth();

  return useQuery({
    queryKey: ["me", userId],
    queryFn: () => api<Me>("/auth/me"),
    staleTime: 5 * 60_000,
  });
}