import { useAuth } from "@clerk/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi, useUpload } from "../../lib/api";
import type { ArtistAccountProfile as Profile } from "../settings/hooks";
export type { Profile };
export { useArtistAccount as useProfile } from "../settings/hooks";

export function useUploadPhoto() {
  const upload = useUpload();
  const queryClient = useQueryClient();
  const { userId } = useAuth();

  return useMutation({
    mutationFn: (file: File) => upload<Profile>("/artists/me/photo", file),
    onSuccess: (profile) => queryClient.setQueryData(["artist", userId], profile),
  });
}

export function useRemovePhoto() {
  const api = useApi();
  const queryClient = useQueryClient();
  const { userId } = useAuth();

  return useMutation({
    mutationFn: () => api<Profile>("/artists/me/photo", { method: "DELETE" }),
    onSuccess: (profile) => queryClient.setQueryData(["artist", userId], profile),
  });
}