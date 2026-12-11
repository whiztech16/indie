import { z } from "zod";
import { BUDGET_BANDS, MAIN_GOALS } from "./enums";

const text = (max: number) => z.string().trim().min(1).max(max);
const optionalText = (max: number) => z.string().trim().max(max).optional();

const httpUrl = z
  .string()
  .trim()
  .max(300)
  .url()
  .refine((value) => /^https?:\/\//i.test(value), "Must start with http:// or https://")
  .optional();

const handle = z
  .string()
  .trim()
  .regex(/^@?[A-Za-z0-9._-]{1,60}$/, "Invalid handle")
  .optional();

const count = z.number().int().min(0).max(1_000_000_000).optional();

export const identityStepSchema = z
  .object({
    stageName: text(80),
    country: text(80),
    city: text(80),
    bio: text(500),
  })
  .strict();

export const musicStepSchema = z
  .object({
    mainGenre: text(60),
    subgenres: z.array(text(40)).max(10).default([]),
    similarArtists: z.array(text(80)).min(2).max(5),
    lyricsLanguage: optionalText(40),
    highlights: optionalText(1000),
    musicLinks: z
      .object({
        spotify: httpUrl,
        youtube: httpUrl,
        audiomack: httpUrl,
        appleMusic: httpUrl,
        soundcloud: httpUrl,
      })
      .strict()
      .default({}),
  })
  .strict();

export const socialStepSchema = z
  .object({
    socialHandles: z
      .object({ tiktok: handle, instagram: handle, x: handle, youtube: handle })
      .strict()
      .default({}),
    targetCountries: z.array(text(80)).min(1).max(10),
    baseline: z
      .object({
        spotifyMonthlyListeners: count,
        youtubeSubscribers: count,
        instagramFollowers: count,
        tiktokFollowers: count,
      })
      .strict()
      .default({}),
  })
  .strict();

export const goalsStepSchema = z
  .object({
    mainGoal: z.enum(MAIN_GOALS),
    budgetBand: z.enum(BUDGET_BANDS),
    biggestChallenge: optionalText(1000),
  })
  .strict();

export type IdentityStep = z.infer<typeof identityStepSchema>;
export type MusicStep = z.infer<typeof musicStepSchema>;
export type SocialStep = z.infer<typeof socialStepSchema>;
export type GoalsStep = z.infer<typeof goalsStepSchema>;