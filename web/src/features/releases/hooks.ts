import { useAuth } from "@clerk/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, useApi } from "../../lib/api";

export type ReleaseType = "single" | "ep" | "album";

export type Release = {
  id: string;
  title: string;
  type: ReleaseType;
  releaseDate: string | null;
  genre: string | null;
  explicit: boolean;
  links: Record<string, string>;
  coverUrl: string | null;
  snippetUrl: string | null;
  videoSnippetUrl: string | null;
  snippetRightsConfirmed: boolean;
};

export const TYPE_LABELS: Record<ReleaseType, string> = {
  single: "Single",
  ep: "EP",
  album: "Album",
};

export function useReleases() {
  const api = useApi();
  const { userId } = useAuth();

  return useQuery({
    queryKey: ["releases", userId],
    queryFn: () => api<Release[]>("/releases"),
    staleTime: 5 * 60_000,
  });
}

function releasePath(id?: string) {
  if (!id || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)) {
    throw new ApiError(404, "Release not found");
  }
  return "/releases/" + id;
}

export function useRelease(id: string | undefined) {
  const api = useApi();
  const { userId } = useAuth();

  return useQuery({
    queryKey: ["release", userId, id],
    queryFn: () => api<Release>(releasePath(id)),
    enabled: Boolean(id),
    staleTime: 60_000,
  });
}

export function useDeleteRelease() {
  const api = useApi();
  const queryClient = useQueryClient();
  const { userId } = useAuth();

  return useMutation({
    mutationFn: (id: string) => api<void>(releasePath(id), { method: "DELETE" }),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ["release", userId, id] });
      void queryClient.invalidateQueries({ queryKey: ["releases", userId] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard", userId] });
    },
  });
}
