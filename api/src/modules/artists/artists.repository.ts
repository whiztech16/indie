import { and, artists, db, eq, sql } from "@indie/db";
import type { Artist, NewArtist } from "@indie/db";

export async function findArtistByUserId(userId: string): Promise<Artist | undefined> {
  const [artist] = await db.select().from(artists).where(eq(artists.userId, userId));
  return artist;
}

export async function updateArtist(userId: string, values: Partial<NewArtist>, expectedPhoto?: string | null): Promise<Artist> {
  const [artist] = await db
    .update(artists)
    .set(values)
    .where(and(eq(artists.userId, userId), expectedPhoto !== undefined ? sql`${artists.photoKey} is not distinct from ${expectedPhoto}` : undefined))
    .returning();
  if (!artist) throw new Error("Artist not found");
  return artist;
}