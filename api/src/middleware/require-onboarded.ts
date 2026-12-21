import type { RequestHandler } from "express";
import { AppError } from "../errors";
import { findArtistByUserId } from "../modules/artists/artists.repository";

export const requireOnboarded: RequestHandler = async (req, _res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Not signed in");
    const artist = await findArtistByUserId(req.user.id);
    if (!artist?.onboardingCompletedAt) {
      throw new AppError(403, "Finish setting up your profile first");
    }
    req.artist = artist;
    next();
  } catch (err) {
    next(err);
  }
};