import type { Artist, User } from "@indie/db";
import { findArtistByUserId } from "./artists.repository";

export function getMyArtist(user: User): Promise<Artist | undefined> {
  return findArtistByUserId(user.id);
}