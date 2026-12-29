import { useAuth } from "@clerk/react";
import { useQuery } from "@tanstack/react-query";
import { useApi } from "../../lib/api";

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