import type { Release } from "./hooks";
import type { CreateRelease } from "@indie/shared";
import type { useApi, useUpload } from "../../lib/api";

export type SaveProgress = { id?: string; uploaded: Map<string, File> };

export async function saveRelease(
  api: ReturnType<typeof useApi>,
  upload: ReturnType<typeof useUpload>,
  progress: SaveProgress,
  id: string | undefined,
  data: CreateRelease,
  media: Record<"cover" | "snippet" | "video", File | null>,
  removeVideo = false,
) {
  const saved = await api<Release>(id ? `/releases/${id}` : "/releases", {
    method: id ? "PATCH" : "POST",
    body: JSON.stringify(id && removeVideo && !media.video ? { ...data, removeVideo: true } : data),
  });
  progress.id = saved.id;
  let latest = saved;
  for (const [kind, file] of Object.entries(media)) {
    if (!file || progress.uploaded.get(kind) === file) continue;
    latest = await upload<Release>(`/releases/${saved.id}/${kind}`, file);
    progress.uploaded.set(kind, file);
  }
  return latest;
}
