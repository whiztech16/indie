import type { Artist, NewArtist, User } from "@indie/db";
import type { ProfileUpdate } from "@indie/shared";
import { definedOnly } from "../../definedOnly";
import { AppError } from "../../errors";
import { findArtistByUserId, updateArtist } from "./artists.repository";

export type Profile = ReturnType<typeof toProfile>;

export function toProfile(artist: Artist) {
  return {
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

export async function getMyArtist(user: User): Promise<Profile | null> {
  const artist = await findArtistByUserId(user.id);
  return artist ? toProfile(artist) : null;
}

export async function updateMyArtist(user: User, data: ProfileUpdate): Promise<Profile> {
  const artist = await findArtistByUserId(user.id);
  if (!artist) throw new AppError(404, "Profile not found");
  if (!artist.onboardingCompletedAt) {
    throw new AppError(409, "Finish setting up your profile first");
  }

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
