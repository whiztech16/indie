import type { RequestHandler } from "express";
import { AppError } from "../../errors";
import { getMyArtist, updateMyArtist } from "./artists.service";

export const getMe: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Not signed in");
    res.json(await getMyArtist(req.user));
  } catch (err) {
    next(err);
  }
};

export const updateMe: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Not signed in");
    res.json(await updateMyArtist(req.user, req.body));
  } catch (err) {
    next(err);
  }
};
