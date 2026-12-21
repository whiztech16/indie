import { z } from "zod";

export const REQUIRED = "Please complete this field.";
export const tooLong = (max: number) => `Please use ${max} characters or fewer.`;

export const text = (max: number) => z.string().trim().min(1, REQUIRED).max(max, tooLong(max));
export const optionalText = (max: number) => z.string().trim().max(max, tooLong(max)).optional();

export const httpUrl = z
  .string()
  .trim()
  .max(300, "That link is too long.")
  .pipe(z.url("Please enter a valid link."))
  .refine((value) => /^https?:\/\//i.test(value), "Links must start with http:// or https://")
  .optional();