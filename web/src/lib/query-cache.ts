import type { QueryClient } from "@tanstack/react-query";
import type { Me } from "../features/auth/hooks";
import type { ArtistAccountProfile } from "../features/settings/hooks";
import type { Release } from "../features/releases/hooks";

// A slower account refresh must not overwrite a newer settings or photo mutation.
export async function loadAccount(
  client: QueryClient,
  userId: string,
  fetchAccount: () => Promise<Me & { artist?: ArtistAccountProfile | null }>,
) {
  const key = ["artist", userId];
  const previous = client.getQueryState(key)?.dataUpdateCount;
  const { artist, ...me } = await fetchAccount();
  if (artist !== undefined && client.getQueryState(key)?.dataUpdateCount === previous) {
    client.setQueryData(key, artist);
  }
  return me;
}

export function listedRelease(client: QueryClient, userId?: string | null, id?: string) {
  if (!userId || !id) return;
  const list = client.getQueryState<Release[]>(["releases", userId]);
  if (!list || list.isInvalidated || list.status !== "success") return;
  const item = list.data?.find(release => release.id === id);
  // Preserve the original age so signed media URLs and edits refresh on schedule.
  if (item) return { item, updatedAt: list.dataUpdatedAt };
}

export function removeCachedRelease(client: QueryClient, userId: string, id: string) {
  const key = ["releases", userId];
  const list = client.getQueryState<Release[]>(key);
  if (list?.data && !list.isInvalidated && list.fetchStatus === "idle") {
    client.setQueryData(key, list.data.filter(item => item.id !== id), { updatedAt: list.dataUpdatedAt });
  } else if (list) {
    void client.invalidateQueries({ queryKey: key });
  }
  client.removeQueries({ queryKey: ["release", userId, id] });
  void client.invalidateQueries({ queryKey: ["dashboard", userId] });
}
