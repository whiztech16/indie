import type { RequestHandler } from "express";
import { AppError } from "../../errors";
import { getCurrentUser } from "./auth.service";

export const me: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Not signed in");
    res.json(await getCurrentUser(req.user));
  } catch (err) {
    next(err);
  }
};