import { Router } from "express";
import { requireAuth } from "../../middleware/require-auth";
import { getMe } from "./artists.controller";

export const artistsRouter = Router();

artistsRouter.use(requireAuth);

artistsRouter.get("/me", getMe);