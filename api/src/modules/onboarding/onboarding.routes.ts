import {
  goalsStepSchema,
  identityStepSchema,
  musicStepSchema,
  socialStepSchema,
} from "@indie/shared";
import { Router } from "express";
import { requireAuth } from "../../middleware/require-auth";
import { validateBody } from "../../middleware/validate";
import { saveGoals, saveIdentity, saveMusic, saveSocial } from "./onboarding.controller";

export const onboardingRouter = Router();

onboardingRouter.use(requireAuth);

onboardingRouter.put("/identity", validateBody(identityStepSchema), saveIdentity);
onboardingRouter.put("/music", validateBody(musicStepSchema), saveMusic);
onboardingRouter.put("/social", validateBody(socialStepSchema), saveSocial);
onboardingRouter.put("/goals", validateBody(goalsStepSchema), saveGoals);