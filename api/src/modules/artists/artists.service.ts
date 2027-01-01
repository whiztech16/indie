import { randomUUID } from "node:crypto";
import type { Artist, NewArtist, User } from "@indie/db";
import { PHOTO_LIMITS, type ProfileUpdate } from "@indie/shared";
import { imageSize } from "image-size";
import { definedOnly } from "../../definedOnly";
import { AppError, logError } from "../../errors";
import { FILE_URL_SECONDS, mediaPrefix, storage, storeMedia, type StagedUpload } from "../../storage";
import { findArtistByUserId, updateArtist } from "./artists.repository";

export type Profile = Awaited<ReturnType<typeof toProfile>>;

export async function toProfile(artist: Artist) {
  return {
    photoUrl: artist.photoKey ? await storage.signedUrl(artist.photoKey, FILE_URL_SECONDS) : null,
    stageName: artist.stageName,
    country: artist.country,
    city: artist.city,
    bio: artist.bio,
    mainGenre: artist.mainGenre,
    subgenres: artist.subgenres,
    lyricsLanguage: artist.lyricsLanguage,
    highlights: artist.highlights,
    musicLinks: artist.musicLinks,
    socialHandles: artist.socialHandles,
    targetCountries: artist.targetCountries,
    mainGoal: artist.mainGoal,
    budgetBand: artist.budgetBand,
    biggestChallenge: artist.biggestChallenge,
    onboardingStep: artist.onboardingStep,
    onboardingComplete: artist.onboardingCompletedAt != null,
  };
}

function clearable(value: string | undefined): string | null | undefined {
  if (value === undefined) return undefined;
  return value.trim() === "" ? null : value;
}

async function requireProfile(user: User): Promise<Artist> {
  const artist = await findArtistByUserId(user.id);
  if (!artist) throw new AppError(404, "Profile not found");
  if (!artist.onboardingCompletedAt) {
    throw new AppError(409, "Finish setting up your profile first");
  }
  return artist;
}

const MAX_PHOTO_PIXELS = 8000;

function photoExtension(data: Buffer): "jpg" | "png" {
  let info: { type?: string; width?: number; height?: number };
  try {
    info = imageSize(data);
  } catch {
    throw new AppError(400, "Please upload a JPG or PNG image.");
  }
  if (info.type !== "jpg" && info.type !== "png") {
    throw new AppError(400, "Please upload a JPG or PNG image.");
  }
  const min = PHOTO_LIMITS.minPixels;
  const width = info.width ?? 0;
  const height = info.height ?? 0;
  if (width < min || height < min) {
    throw new AppError(400, `Your photo must be at least ${min} by ${min} pixels.`);
  }
  if (width > MAX_PHOTO_PIXELS || height > MAX_PHOTO_PIXELS) {
    throw new AppError(400, `Your photo must be ${MAX_PHOTO_PIXELS} by ${MAX_PHOTO_PIXELS} pixels or smaller.`);
  }
  return info.type;
}

export async function updateMyArtist(user: User, data: ProfileUpdate): Promise<Profile> {
  const artist = await requireProfile(user);

  const changes = Object.fromEntries(
    Object.entries({
      stageName: data.stageName,
      country: data.country,
      city: data.city,
      bio: data.bio,
      mainGenre: data.mainGenre,
      subgenres: data.subgenres,
      lyricsLanguage: clearable(data.lyricsLanguage),
      highlights: clearable(data.highlights),
      musicLinks: data.musicLinks && definedOnly(data.musicLinks),
      socialHandles: data.socialHandles && definedOnly(data.socialHandles),
      targetCountries: data.targetCountries,
      mainGoal: data.mainGoal,
      budgetBand: data.budgetBand,
      biggestChallenge: clearable(data.biggestChallenge),
    }).filter(([, value]) => value !== undefined),
  ) as Partial<NewArtist>;

  if (Object.keys(changes).length === 0) return toProfile(artist);
  return toProfile(await updateArtist(user.id, changes));
}

export async function uploadMyPhoto(user: User, body: unknown, source?: StagedUpload): Promise<Profile> {
  const artist = await requireProfile(user);
  if (!Buffer.isBuffer(body) || body.length === 0) {
    throw new AppError(400, "Please choose a file to upload.");
  }

  if (source && artist.updatedAt.toISOString() !== source.revision) {
    throw new AppError(409, "Profile changed during upload. Please retry.");
  }
  const key = `${mediaPrefix}${artist.id}/photo/${randomUUID()}.${photoExtension(body)}`;
  await storeMedia(key, body, source);

  let updated: Artist;
  try {
    updated = await updateArtist(user.id, { photoKey: key }, artist.photoKey);
  } catch (err) {
    storage.remove(key).catch((removeErr) => logError(removeErr, { where: "removePhoto" }));
    throw err;
  }

  if (artist.photoKey) {
    storage.remove(artist.photoKey).catch((err) => logError(err, { where: "removePhoto" }));
  }
  return toProfile(updated);
}

export async function removeMyPhoto(user: User): Promise<Profile> {
  const artist = await requireProfile(user);
  if (!artist.photoKey) return toProfile(artist);

  const previous = artist.photoKey;
  const updated = await updateArtist(user.id, { photoKey: null }, previous);
  storage.remove(previous).catch((err) => logError(err, { where: "removePhoto" }));
  return toProfile(updated);
}