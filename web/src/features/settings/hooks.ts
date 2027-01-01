import { useAuth } from "@clerk/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { BudgetBand, MainGoal, ProfileUpdate } from "@indie/shared";
import { useApi } from "../../lib/api";

export type ArtistAccountProfile = {
  photoUrl: string | null;
  stageName: string;
  country: string | null;
  city: string | null;
  bio: string | null;
  mainGenre: string | null;
  subgenres: string[];
  lyricsLanguage: string | null;
  highlights: string | null;
  musicLinks: Record<string, string>;
  socialHandles: Record<string, string>;
  targetCountries: string[];
  mainGoal: MainGoal | null;
  budgetBand: BudgetBand | null;
  biggestChallenge: string | null;
  onboardingStep: number;
  onboardingComplete: boolean;
};

export function useArtistAccount() {
  const api = useApi();
  const { isLoaded, userId } = useAuth();

  return useQuery({
    queryKey: ["artist", userId],
    queryFn: () => api<ArtistAccountProfile | null>("/artists/me"),
    enabled: isLoaded && Boolean(userId),
    staleTime: 60_000,
  });
}

export function useUpdateArtistAccount() {
  const api = useApi();
  const queryClient = useQueryClient();
  const { userId } = useAuth();

  return useMutation({
    mutationFn: (changes: ProfileUpdate) =>
      api<ArtistAccountProfile>("/artists/me", {
        method: "PATCH",
        body: JSON.stringify(changes),
      }),
    onSuccess: (profile) => {
      queryClient.setQueryData<ArtistAccountProfile | null>(["artist", userId], profile);
      void queryClient.invalidateQueries({ queryKey: ["dashboard", userId] });
    },
  });
}
