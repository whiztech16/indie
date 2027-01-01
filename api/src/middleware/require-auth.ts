import { timed } from "../performance";
import { getAuth } from "@clerk/express";
import type { RequestHandler } from "express";
import { AppError } from "../errors";
import { resolveAccount } from "../modules/auth/auth.service";

export const requireAuth: RequestHandler = async (req, res, next) => {
  // Account responses may include private profile data and signed media URLs.
  res.setHeader("Cache-Control", "private, no-store");
  try {
    const { userId } = getAuth(req);
    if (!userId) throw new AppError(401, "Not signed in");
    const { user, artist } = await timed("account", () => resolveAccount(userId));
    req.user = user;
    req.artist = artist ?? undefined;
    next();
  } catch (err) {
    next(err);
  }
};
