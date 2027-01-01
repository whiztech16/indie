import { listedRelease, removeCachedRelease } from "../../lib/query-cache";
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

export function useRelease(id: string | undefined, deleting = false) {
  const api = useApi();
  const { userId } = useAuth();

  const cached = listedRelease(useQueryClient(), userId, id);
  return useQuery({
    initialData: cached?.item,
    initialDataUpdatedAt: cached?.updatedAt,
    queryKey: ["release", userId, id],
    queryFn: () => api<Release>(releasePath(id)),
    enabled: Boolean(userId && id) && !deleting,
    staleTime: 60_000,
  });
}

export function useDeleteRelease() {
  const api = useApi();
  const queryClient = useQueryClient();
  const { userId } = useAuth();

  return useMutation({
    mutationFn: async (id: string) => {
      const path = releasePath(id);
      try {
        await api<void>(path, { method: "DELETE" });
      } catch (error) {
        if (error instanceof ApiError) throw error;
        // A timeout can arrive after the server committed. Never repeat the write.
        try {
          await api<Release>(path);
        } catch (check) {
          if (check instanceof ApiError && check.status === 404) return;
        }
        throw new ApiError(0, "Deletion could not be confirmed. Refresh the list before retrying.");
      }
    },
    onSuccess: (_data, id) => {
      if (userId) removeCachedRelease(queryClient, userId, id);
    },
  });
}
