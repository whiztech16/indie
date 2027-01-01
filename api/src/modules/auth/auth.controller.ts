import { toProfile } from "../artists/artists.service";
import type { RequestHandler } from "express";
import { AppError } from "../../errors";
import { getCurrentUser } from "./auth.service";

export const me: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Not signed in");
    const account = getCurrentUser(req.user, req.artist);
    if (req.query.include === "artist") {
      res.json({ ...account, artist: req.artist ? await toProfile(req.artist) : null });
      return;
    }
    res.json(account);
  } catch (err) {
    next(err);
  }
};