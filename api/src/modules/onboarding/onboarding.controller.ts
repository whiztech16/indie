import type { Artist, User } from "@indie/db";
import type { RequestHandler } from "express";
import { AppError } from "../../errors";
import { toProfile } from "../artists/artists.service";
import {
  saveGoalsStep,
  saveIdentityStep,
  saveMusicStep,
  saveSocialStep,
} from "./onboarding.service";

function stepHandler<T>(save: (user: User, data: T) => Promise<Artist>): RequestHandler {
  return async (req, res, next) => {
    try {
      if (!req.user) throw new AppError(401, "Not signed in");
      res.json(await toProfile(await save(req.user, req.body)));
    } catch (err) {
      next(err);
    }
  };
}

export const saveIdentity = stepHandler(saveIdentityStep);
export const saveMusic = stepHandler(saveMusicStep);
export const saveSocial = stepHandler(saveSocialStep);
export const saveGoals = stepHandler(saveGoalsStep);