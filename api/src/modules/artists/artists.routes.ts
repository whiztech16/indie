import { PHOTO_LIMITS, profileUpdateSchema } from "@indie/shared";
import express, { Router } from "express";
import { requireAuth } from "../../middleware/require-auth";
import { writeRateLimit } from "../../middleware/rate-limit";
import { validateBody } from "../../middleware/validate";
import { getMe, removePhoto, updateMe, uploadPhoto } from "./artists.controller";

export const artistsRouter = Router();

artistsRouter.use(requireAuth);

artistsRouter.get("/me", getMe);
artistsRouter.patch("/me", writeRateLimit, validateBody(profileUpdateSchema), updateMe);
artistsRouter.put(
  "/me/photo",
  writeRateLimit,
  express.raw({ type: () => true, limit: PHOTO_LIMITS.bytes }),
  uploadPhoto,
);
artistsRouter.delete("/me/photo", writeRateLimit, removePhoto);