import { z } from "zod";
import { BUDGET_BANDS, MAIN_GOALS } from "./enums";

const REQUIRED = "Please complete this field.";
const tooLong = (max: number) => `Please use ${max} characters or fewer.`;

const text = (max: number) => z.string().trim().min(1, REQUIRED).max(max, tooLong(max));
const optionalText = (max: number) => z.string().trim().max(max, tooLong(max)).optional();

const httpUrl = z
  .string()
  .trim()
  .max(300, "That link is too long.")
  .pipe(z.url("Please enter a valid link."))
  .refine((value) => /^https?:\/\//i.test(value), "Links must start with http:// or https://")
  .optional();

const handle = z
  .string()
  .trim()
  .regex(/^@?[A-Za-z0-9._-]{1,60}$/, "Use letters, numbers, dots, dashes and underscores only.")
  .optional();

const count = z
  .number()
  .int("Please enter a whole number.")
  .min(0, "Please enter 0 or more.")
  .max(1_000_000_000, "That number is too large.")
  .optional();

const fields = {
  stageName: text(80),
  country: z.string().trim().min(1, "Please choose a country.").max(80, tooLong(80)),
  city: text(80),
  bio: text(500),
  mainGenre: z.string().trim().min(1, "Please choose a type of music.").max(60, tooLong(60)),
  subgenres: z.array(text(40)).max(10, "Please choose up to 10 subgenres."),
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
    .strict(),
  socialHandles: z
    .object({ tiktok: handle, instagram: handle, x: handle, youtube: handle })
    .strict(),
  targetCountries: z
    .array(text(80))
    .min(1, "Please choose at least one country.")
    .max(10, "Please choose up to 10 countries."),
  mainGoal: z.enum(MAIN_GOALS),
  budgetBand: z.enum(BUDGET_BANDS),
  biggestChallenge: optionalText(1000),
};

export const identityStepSchema = z
  .object({
    stageName: fields.stageName,
    country: fields.country,
    city: fields.city,
    bio: fields.bio,
  })
  .strict();

export const musicStepSchema = z
  .object({
    mainGenre: fields.mainGenre,
    subgenres: fields.subgenres.default([]),
    lyricsLanguage: fields.lyricsLanguage,
    highlights: fields.highlights,
    musicLinks: fields.musicLinks.default({}),
  })
  .strict();

export const socialStepSchema = z
  .object({
    socialHandles: fields.socialHandles.default({}),
    targetCountries: fields.targetCountries,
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
    mainGoal: fields.mainGoal,
    budgetBand: fields.budgetBand,
    biggestChallenge: fields.biggestChallenge,
  })
  .strict();

export const profileUpdateSchema = z.object(fields).partial().strict();

export type IdentityStep = z.infer<typeof identityStepSchema>;
export type MusicStep = z.infer<typeof musicStepSchema>;
export type SocialStep = z.infer<typeof socialStepSchema>;
export type GoalsStep = z.infer<typeof goalsStepSchema>;
export type ProfileUpdate = z.infer<typeof profileUpdateSchema>;
