import type { Artist, User } from "@indie/db";

declare global {
  namespace Express {
    interface Request {
      user?: User;
      artist?: Artist;
    }
  }
}