import { uploadHandler } from "../files/uploads";
import { requireOnboarded } from "../../middleware/require-onboarded";
import { PHOTO_LIMITS, profileUpdateSchema } from "@indie/shared";
import express, { Router } from "express";
import { requireAuth } from "../../middleware/require-auth";
import { writeRateLimit } from "../../middleware/rate-limit";
import { validateBody } from "../../middleware/validate";
import { getMe, removePhoto, updateMe, uploadPhoto } from "./artists.controller";

export const artistsRouter = Router();

artistsRouter.use(requireAuth);

artistsRouter.post("/me/photo/upload-url", writeRateLimit, requireOnboarded, uploadHandler("photo", "sign"));
artistsRouter.post("/me/photo/complete-upload", writeRateLimit, requireOnboarded, uploadHandler("photo", "complete"));
artistsRouter.get("/me", getMe);
artistsRouter.patch("/me", writeRateLimit, validateBody(profileUpdateSchema), updateMe);
artistsRouter.put(
  "/me/photo",
  writeRateLimit,
  express.raw({ type: () => true, limit: PHOTO_LIMITS.bytes }),
  uploadPhoto,
);
artistsRouter.delete("/me/photo", writeRateLimit, removePhoto);