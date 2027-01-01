import { z } from "zod";
import { httpUrl, optionalText, text } from "./common";
import { RELEASE_TYPES } from "./enums";

export const UPLOAD_LIMITS = {
  coverBytes: 5 * 1024 * 1024,
  snippetBytes: 20 * 1024 * 1024,
  videoSnippetBytes: 50 * 1024 * 1024,
  coverMinPixels: 1000,
  snippetMinSeconds: 15,
  snippetMaxSeconds: 70,
} as const;

function isRealDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const releaseFields = {
  title: text(120),
  type: z.enum(RELEASE_TYPES, { error: "Please choose a type." }),
  releaseDate: z
    .string()
    .trim()
    .refine((value) => value === "" || isRealDate(value), "Please enter a valid date.")
    .optional(),
  genre: optionalText(60),
  explicit: z.boolean().optional(),
  links: z
    .object({
      spotify: httpUrl,
      appleMusic: httpUrl,
      youtube: httpUrl,
      audiomack: httpUrl,
      soundcloud: httpUrl,
    })
    .strict()
    .optional(),
  rightsConfirmed: z.literal(true, { error: "Please confirm you own the snippet." }).optional(),
};

export const createReleaseSchema = z.object(releaseFields).strict();
export const updateReleaseSchema = z
  .object({ ...releaseFields, removeVideo: z.literal(true) })
  .partial()
  .strict();

export type CreateRelease = z.infer<typeof createReleaseSchema>;
export type UpdateRelease = z.infer<typeof updateReleaseSchema>;
