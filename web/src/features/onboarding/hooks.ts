import { useAuth } from "@clerk/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "../../lib/api";
import type { Me } from "../auth/hooks";
import type { ArtistAccountProfile as ArtistProfile } from "../settings/hooks";
export type { ArtistProfile };
export { useArtistAccount as useMyArtist } from "../settings/hooks";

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
              onboardingComplete: artist.onboardingComplete,
            }
          : current,
      );
      queryClient.setQueryData<ArtistProfile | null>(["artist", userId], artist);
    },
  });
}
