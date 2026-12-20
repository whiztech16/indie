import { z } from "zod";
import { BUDGET_BANDS, MAIN_GOALS } from "./enums";

const text = (max: number, required: string, label: string) =>
  z
    .string()
    .trim()
    .min(1, required)
    .max(max, `${label} must be ${max} characters or fewer`);

const optionalText = (max: number, label: string) =>
  z.string().trim().max(max, `${label} must be ${max} characters or fewer`).optional();

const httpUrl = z
  .url("Enter a valid link")
  .trim()
  .max(300, "That link is too long")
  .refine((value) => /^https?:\/\//i.test(value), "Link must start with http:// or https://")
  .optional();

const handle = z
  .string()
  .trim()
  .regex(/^@?[A-Za-z0-9._-]{1,60}$/, "Use letters, numbers, dots, dashes or underscores only")
  .optional();

const count = z
  .number("Enter a whole number")
  .int("Enter a whole number")
  .min(0, "The number can't be negative")
  .max(1_000_000_000, "That number is too large")
  .optional();

export const identityStepSchema = z
  .object({
    stageName: text(80, "Enter your stage name", "Stage name"),
    country: text(80, "Choose your country", "Country"),
    city: text(80, "Enter your city", "City"),
    bio: text(500, "Write a short bio", "Bio"),
  })
  .strict();

export const musicStepSchema = z
  .object({
    mainGenre: text(60, "Choose your type of music", "Type of music"),
    subgenres: z
      .array(text(40, "Enter a subgenre", "Subgenre"))
      .max(10, "You can add up to 10 subgenres")
      .default([]),
    lyricsLanguage: optionalText(40, "Language"),
    highlights: optionalText(1000, "Highlights"),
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
    targetCountries: z
      .array(text(80, "Choose a country", "Country"))
      .min(1, "Pick at least one country")
      .max(10, "You can pick up to 10 countries"),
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
    mainGoal: z.enum(MAIN_GOALS, "Choose your main goal"),
    budgetBand: z.enum(BUDGET_BANDS, "Choose a budget range"),
    biggestChallenge: optionalText(1000, "Biggest challenge"),
  })
  .strict();

export type IdentityStep = z.infer<typeof identityStepSchema>;
export type MusicStep = z.infer<typeof musicStepSchema>;
export type SocialStep = z.infer<typeof socialStepSchema>;
export type GoalsStep = z.infer<typeof goalsStepSchema>;