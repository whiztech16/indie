import { Router } from "express";
import { requireAuth } from "../../middleware/require-auth";
import { me } from "./auth.controller";

export const authRouter = Router();

authRouter.get("/me", requireAuth, me);