import { profileUpdateSchema } from "@indie/shared";
import { Router } from "express";
import { requireAuth } from "../../middleware/require-auth";
import { writeRateLimit } from "../../middleware/rate-limit";
import { validateBody } from "../../middleware/validate";
import { getMe, updateMe } from "./artists.controller";

export const artistsRouter = Router();

artistsRouter.use(requireAuth);

artistsRouter.get("/me", getMe);
artistsRouter.patch("/me", writeRateLimit, validateBody(profileUpdateSchema), updateMe);

artistsRouter.patch("/me", writeRateLimit, validateBody(profileUpdateSchema), updateMe);