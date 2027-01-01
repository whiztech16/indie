import { timed } from "../../performance";
import { randomUUID } from "node:crypto";
import type { Artist, Release } from "@indie/db";
import type { CreateRelease, UpdateRelease } from "@indie/shared";
import { definedOnly } from "../../definedOnly";
import { AppError, logError } from "../../errors";
import { FILE_URL_SECONDS, mediaPrefix, storage, storeMedia, type StagedUpload } from "../../storage";
import { inspectCover, inspectSnippet, inspectVideoSnippet } from "./release-files";
import {
  countCampaigns,
  countReleases,
  deleteRelease,
  findRelease,
  insertRelease,
  listReleases,
  updateRelease,
  type NewRelease,
} from "./releases.repository";

const MAX_RELEASES = 10;

export type ReleaseView = Awaited<ReturnType<typeof toView>>;

export async function toView(release: Release) {
  return {
    id: release.id,
    title: release.title,
    type: release.type,
    releaseDate: release.releaseDate,
    genre: release.genre,
    explicit: release.explicit,
    links: release.links,
    coverUrl: release.coverKey ? await storage.signedUrl(release.coverKey, FILE_URL_SECONDS) : null,
    snippetUrl: release.snippetKey ? await storage.signedUrl(release.snippetKey, FILE_URL_SECONDS) : null,
    videoSnippetUrl: release.videoSnippetKey
      ? await storage.signedUrl(release.videoSnippetKey, FILE_URL_SECONDS)
      : null,
    snippetRightsConfirmed: release.snippetRightsConfirmedAt != null,
    status: release.status,
    createdAt: release.createdAt,
  };
}

function clearable(value: string | undefined): string | null | undefined {
  if (value === undefined) return undefined;
  return value.trim() === "" ? null : value;
}

function asBuffer(data: unknown): Buffer {
  if (!Buffer.isBuffer(data) || data.length === 0) {
    throw new AppError(400, "Please choose a file to upload.");
  }
  return data;
}

async function requireRelease(artist: Artist, id: string): Promise<Release> {
  const release = await timed("release", () => findRelease(artist.id, id));
  if (!release) throw new AppError(404, "Release not found");
  return release;
}

function forget(key: string | null) {
  if (!key) return;
  storage.remove(key).catch((err) => logError(err, { where: "removeFile" }));
}

export async function listMyReleases(artist: Artist): Promise<ReleaseView[]> {
  return Promise.all((await listReleases(artist.id)).map(toView));
}

export async function getMyRelease(artist: Artist, id: string): Promise<ReleaseView> {
  return toView(await requireRelease(artist, id));
}

export async function createMyRelease(artist: Artist, data: CreateRelease): Promise<ReleaseView> {
  if ((await countReleases(artist.id)) >= MAX_RELEASES) {
    throw new AppError(409, `You can have up to ${MAX_RELEASES} releases for now.`);
  }

  const release = await insertRelease({
    artistId: artist.id,
    title: data.title,
    type: data.type,
    releaseDate: data.releaseDate ? data.releaseDate : null,
    genre: data.genre ? data.genre : null,
    explicit: data.explicit ?? false,
    links: data.links ? definedOnly(data.links) : {},
    snippetRightsConfirmedAt: data.rightsConfirmed ? new Date() : null,
  });
  return toView(release);
}

export async function updateMyRelease(
  artist: Artist,
  id: string,
  data: UpdateRelease,
): Promise<ReleaseView> {
  const release = await requireRelease(artist, id);

  const removedKey = data.removeVideo ? release.videoSnippetKey : null;
  const changes = Object.fromEntries(
    Object.entries({
      videoSnippetKey: removedKey ? null : undefined,
      title: data.title,
      type: data.type,
      releaseDate: clearable(data.releaseDate),
      genre: clearable(data.genre),
      explicit: data.explicit,
      links: data.links && definedOnly(data.links),
      snippetRightsConfirmedAt:
        data.rightsConfirmed && !release.snippetRightsConfirmedAt ? new Date() : undefined,
    }).filter(([, value]) => value !== undefined),
  ) as Partial<NewRelease>;

  if (Object.keys(changes).length === 0) return toView(release);
  const updated = await updateRelease(artist.id, id, changes, removedKey ? { field: "videoSnippetKey", value: removedKey } : undefined);
  if (!updated && removedKey) {
    throw new AppError(409, "This release changed. Reload it before removing the video.");
  }
  if (!updated) throw new AppError(404, "Release not found");
  forget(removedKey);
  return toView(updated);
}

export async function deleteMyRelease(artist: Artist, id: string): Promise<void> {
  const release = await requireRelease(artist, id);
  if ((await countCampaigns(release.id)) > 0) {
    throw new AppError(409, "This release has campaigns, so it cannot be deleted yet.");
  }
  await deleteRelease(artist.id, id);
  forget(release.coverKey);
  forget(release.snippetKey);
  forget(release.videoSnippetKey);
}

async function replaceFile(
  artist: Artist,
  release: Release,
  kind: "cover" | "snippet" | "video",
  ext: string,
  data: Buffer,
  source?: StagedUpload,
): Promise<ReleaseView> {
  const key = `${mediaPrefix}${artist.id}/${kind}/${randomUUID()}.${ext}`;
  if (source && release.updatedAt.toISOString() !== source.revision) {
    throw new AppError(409, "Release changed during upload. Please retry.");
  }
  const field = kind === "cover" ? "coverKey" : kind === "snippet" ? "snippetKey" : "videoSnippetKey";
  const previous = release[field];
  await storeMedia(key, data, source);

  let updated: Release | undefined;
  try {
    updated = await updateRelease(artist.id, release.id, { [field]: key }, { field, value: previous });
  } catch (error) {
    forget(key);
    throw error;
  }
  if (!updated) {
    forget(key);
    throw new AppError(409, "Release changed during upload. Please retry.");
  }

  forget(previous);
  return toView(updated);
}

export async function uploadCover(artist: Artist, id: string, body: unknown, source?: StagedUpload): Promise<ReleaseView> {
  const release = await requireRelease(artist, id);
  const data = asBuffer(body);
  const { ext } = await timed("validate", async () => inspectCover(data));
  return replaceFile(artist, release, "cover", ext, data, source);
}

export async function uploadSnippet(
  artist: Artist,
  id: string,
  body: unknown,
  source?: StagedUpload,
): Promise<ReleaseView> {
  const release = await requireRelease(artist, id);
  if (!release.snippetRightsConfirmedAt) {
    throw new AppError(409, "Please confirm you own the snippet first.");
  }
  const data = asBuffer(body);
  const { ext } = await timed("validate", () => inspectSnippet(data));
  return replaceFile(artist, release, "snippet", ext, data, source);
}

export async function uploadVideoSnippet(
  artist: Artist,
  id: string,
  body: unknown,
  source?: StagedUpload,
): Promise<ReleaseView> {
  const release = await requireRelease(artist, id);
  if (!release.snippetRightsConfirmedAt) {
    throw new AppError(409, "Please confirm you own the snippet first.");
  }
  const data = asBuffer(body);
  const { ext } = await timed("validate", () => inspectVideoSnippet(data));
  return replaceFile(artist, release, "video", ext, data, source);
}
