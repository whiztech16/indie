import type { Artist, User } from "@indie/db";
import type { GoalsStep, IdentityStep, MusicStep, SocialStep } from "@indie/shared";
import { AppError } from "../../errors";
import { findArtistByUserId, updateArtist } from "../artists/artists.repository";
import { saveIdentity, updateArtistWithBaselines } from "./onboarding.repository";

const LAST_STEP = 4;

const BASELINE_METRICS = [
  { key: "spotifyMonthlyListeners", platform: "spotify", metric: "monthly_listeners" },
  { key: "youtubeSubscribers", platform: "youtube", metric: "subscribers" },
  { key: "instagramFollowers", platform: "instagram", metric: "followers" },
  { key: "tiktokFollowers", platform: "tiktok", metric: "followers" },
] as const;

function definedOnly(values: Record<string, string | undefined>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(values).filter((entry): entry is [string, string] => entry[1] !== undefined),
  );
}

function baselineRows(baseline: SocialStep["baseline"]) {
  return BASELINE_METRICS.flatMap(({ key, platform, metric }) => {
    const value = baseline[key];
    return value === undefined ? [] : [{ platform, metric, value }];
  });
}

function progressFor(artist: Artist, step: number) {
  const onboardingStep = Math.max(artist.onboardingStep, step);
  const onboardingCompletedAt =
    onboardingStep >= LAST_STEP ? (artist.onboardingCompletedAt ?? new Date()) : null;
  return { onboardingStep, onboardingCompletedAt };
}

async function requireArtistForStep(userId: string, step: number): Promise<Artist> {
  const artist = await findArtistByUserId(userId);
  if (!artist) throw new AppError(409, "Complete the identity step first");
  if (artist.onboardingStep < step - 1) throw new AppError(409, "Complete the previous step first");
  return artist;
}

export function saveIdentityStep(user: User, data: IdentityStep): Promise<Artist> {
  return saveIdentity(user.id, data);
}

export async function saveMusicStep(user: User, data: MusicStep): Promise<Artist> {
  const artist = await requireArtistForStep(user.id, 2);
  return updateArtist(user.id, {
    mainGenre: data.mainGenre,
    subgenres: data.subgenres,
    similarArtists: data.similarArtists,
    lyricsLanguage: data.lyricsLanguage ?? null,
    highlights: data.highlights ?? null,
    musicLinks: definedOnly(data.musicLinks),
    ...progressFor(artist, 2),
  });
}

export async function saveSocialStep(user: User, data: SocialStep): Promise<Artist> {
  const artist = await requireArtistForStep(user.id, 3);
  return updateArtistWithBaselines(
    user.id,
    {
      socialHandles: definedOnly(data.socialHandles),
      targetCountries: data.targetCountries,
      ...progressFor(artist, 3),
    },
    baselineRows(data.baseline),
  );
}

export async function saveGoalsStep(user: User, data: GoalsStep): Promise<Artist> {
  const artist = await requireArtistForStep(user.id, 4);
  return updateArtist(user.id, {
    mainGoal: data.mainGoal,
    budgetBand: data.budgetBand,
    biggestChallenge: data.biggestChallenge ?? null,
    ...progressFor(artist, 4),
  });
}