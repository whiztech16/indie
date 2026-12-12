import { artists, db, eq } from "@indie/db";
import type { Artist, NewArtist } from "@indie/db";

export async function findArtistByUserId(userId: string): Promise<Artist | undefined> {
  const [artist] = await db.select().from(artists).where(eq(artists.userId, userId));
  return artist;
}

export async function updateArtist(userId: string, values: Partial<NewArtist>): Promise<Artist> {
  const [artist] = await db
    .update(artists)
    .set(values)
    .where(eq(artists.userId, userId))
    .returning();
  if (!artist) throw new Error("Artist not found");
  return artist;
}