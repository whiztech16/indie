import type { RequestHandler } from "express";
import { AppError } from "../errors";

export const requireOnboarded: RequestHandler = (req, _res, next) => {
  const { user, artist } = req;
  if (!user) return next(new AppError(401, "Not signed in"));
  if (!artist?.onboardingCompletedAt || artist.userId !== user.id) {
    return next(new AppError(403, "Finish setting up your profile first"));
  }
  next();
};
