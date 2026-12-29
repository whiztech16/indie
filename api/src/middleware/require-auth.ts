import { getAuth } from "@clerk/express";
import type { RequestHandler } from "express";
import { AppError } from "../errors";
import { getOrCreateUser } from "../modules/auth/auth.service";

export const requireAuth: RequestHandler = async (req, res, next) => {
  // Account responses may include private profile data and signed media URLs.
  res.setHeader("Cache-Control", "private, no-store");
  try {
    const { userId } = getAuth(req);
    if (!userId) throw new AppError(401, "Not signed in");
    req.user = await getOrCreateUser(userId);
    next();
  } catch (err) {
    next(err);
  }
};
