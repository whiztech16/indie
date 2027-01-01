import { uploadHandler } from "../files/uploads";
import { UPLOAD_LIMITS, createReleaseSchema, updateReleaseSchema } from "@indie/shared";
import express, { Router } from "express";
import { releaseRateLimit } from "../../middleware/rate-limit";
import { requireAuth } from "../../middleware/require-auth";
import { requireOnboarded } from "../../middleware/require-onboarded";
import { validateBody } from "../../middleware/validate";
import {
  create,
  getOne,
  list,
  remove,
  update,
  uploadCover,
  uploadSnippet,
  uploadVideoSnippet,
} from "./releases.controller";

export const releasesRouter = Router();

releasesRouter.use(requireAuth, requireOnboarded, releaseRateLimit);

releasesRouter.post("/:id/:kind/upload-url", uploadHandler("release", "sign"));
releasesRouter.post("/:id/:kind/complete-upload", uploadHandler("release", "complete"));
releasesRouter.get("/", list);
releasesRouter.post("/", validateBody(createReleaseSchema), create);
releasesRouter.get("/:id", getOne);
releasesRouter.patch("/:id", validateBody(updateReleaseSchema), update);
releasesRouter.delete("/:id", remove);
releasesRouter.put(
  "/:id/cover",
  express.raw({ type: () => true, limit: UPLOAD_LIMITS.coverBytes }),
  uploadCover,
);
releasesRouter.put(
  "/:id/snippet",
  express.raw({ type: () => true, limit: UPLOAD_LIMITS.snippetBytes }),
  uploadSnippet,
);
releasesRouter.put(
  "/:id/video",
  express.raw({ type: () => true, limit: UPLOAD_LIMITS.videoSnippetBytes }),
  uploadVideoSnippet,
);