import type { RequestHandler } from "express";
import { AppError } from "../../errors";
import { getMyArtist } from "./artists.service";

export const getMe: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Not signed in");
    res.json((await getMyArtist(req.user)) ?? null);
  } catch (err) {
    next(err);
  }
};