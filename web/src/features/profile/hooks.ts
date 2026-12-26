import { useAuth } from "@clerk/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useApi, useUpload } from "../../lib/api";

export type Profile = {
  photoUrl: string | null;
  stageName: string;
  city: string | null;
  country: string | null;
};

export function useProfile() {
  const api = useApi();
  const { userId } = useAuth();

  return useQuery({
    queryKey: ["profile", userId],
    queryFn: () => api<Profile>("/artists/me"),
    staleTime: 5 * 60_000,
  });
}

export function useUploadPhoto() {
  const upload = useUpload();
  const queryClient = useQueryClient();
  const { userId } = useAuth();

  return useMutation({
    mutationFn: (file: File) => upload<Profile>("/artists/me/photo", file),
    onSuccess: (profile) => queryClient.setQueryData(["profile", userId], profile),
  });
}

export function useRemovePhoto() {
  const api = useApi();
  const queryClient = useQueryClient();
  const { userId } = useAuth();

  return useMutation({
    mutationFn: () => api<Profile>("/artists/me/photo", { method: "DELETE" }),
    onSuccess: (profile) => queryClient.setQueryData(["profile", userId], profile),
  });
}