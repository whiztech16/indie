import type { RequestHandler } from "express";
import { AppError } from "../../errors";
import { getDashboard, parseRange } from "./dashboard.service";

export const getOne: RequestHandler = async (req, res, next) => {
  try {
    if (!req.artist) throw new AppError(403, "Finish setting up your profile first");
    // Unsupported or missing ?days falls back to 30 in parseRange
    res.json(await getDashboard(req.artist, parseRange(req.query.days)));
  } catch (err) {
    next(err);
  }
};