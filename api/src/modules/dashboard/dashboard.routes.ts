import { Router } from "express";
import { requireAuth } from "../../middleware/require-auth";
import { requireOnboarded } from "../../middleware/require-onboarded";
import { getOne } from "./dashboard.controller";

export const dashboardRouter = Router();

// GET /api/v1/dashboard?days=7|30|90
dashboardRouter.use(requireAuth, requireOnboarded);
dashboardRouter.get("/", getOne);