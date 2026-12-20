import { useAuth } from "@clerk/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useApi } from "../../lib/api";
import type { Me } from "../auth/hooks";

export type ArtistProfile = {
  id: string;
  stageName: string;
  country: string | null;
  city: string | null;
  bio: string | null;
  mainGenre: string | null;
  subgenres: string[];
  lyricsLanguage: string | null;
  highlights: string | null;
  musicLinks: Record<string, string>;
  onboardingStep: number;
  onboardingCompletedAt: string | null;
  updatedAt: string;
};

export function useMyArtist() {
  const api = useApi();
  const { isLoaded, userId } = useAuth();

  return useQuery({
    queryKey: ["artist", userId],
    queryFn: () => api<ArtistProfile | null>("/artists/me"),
    enabled: isLoaded && Boolean(userId),
    staleTime: 60_000,
  });
}

export function useSaveStep(step: "identity" | "music" | "social" | "goals") {
  const api = useApi();
  const queryClient = useQueryClient();
  const { userId } = useAuth();

  return useMutation({
    mutationFn: (data: unknown) =>
      api<ArtistProfile>(`/onboarding/${step}`, { method: "PUT", body: JSON.stringify(data) }),
    onSuccess: (artist) => {
      queryClient.setQueryData<Me>(["me", userId], (current) =>
        current
          ? {
              ...current,
              onboardingStep: artist.onboardingStep,
              onboardingComplete: artist.onboardingCompletedAt != null,
            }
          : current,
      );
      queryClient.setQueryData<ArtistProfile | null>(["artist", userId], artist);
    },
  });
}
