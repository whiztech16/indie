import type { RequestHandler } from "express";
import { AppError } from "../../errors";
import { toProfile, removeMyPhoto, updateMyArtist, uploadMyPhoto } from "./artists.service";

export const getMe: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Not signed in");
    res.json(req.artist ? await toProfile(req.artist) : null);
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
export const uploadPhoto: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Not signed in");
    res.json(await uploadMyPhoto(req.user, req.body));
  } catch (err) {
    next(err);
  }
};

export const removePhoto: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Not signed in");
    res.json(await removeMyPhoto(req.user));
  } catch (err) {
    next(err);
  }
};