import { and, artists, db, eq, metricSnapshots } from "@indie/db";
import type { Artist, NewArtist } from "@indie/db";
import type { IdentityStep } from "@indie/shared";

export type BaselineRow = { platform: string; metric: string; value: number };

export async function saveIdentity(userId: string, data: IdentityStep): Promise<Artist> {
  const [artist] = await db
    .insert(artists)
    .values({ userId, ...data, onboardingStep: 1 })
    .onConflictDoUpdate({ target: artists.userId, set: data })
    .returning();
  if (!artist) throw new Error("Artist row missing after save");
  return artist;
}

export async function updateArtistWithBaselines(
  userId: string,
  values: Partial<NewArtist>,
  baselines: BaselineRow[],
): Promise<Artist> {
  return db.transaction(async (tx) => {
    const [artist] = await tx
      .update(artists)
      .set(values)
      .where(eq(artists.userId, userId))
      .returning();
    if (!artist) throw new Error("Artist not found");

    await tx
      .delete(metricSnapshots)
      .where(and(eq(metricSnapshots.artistId, artist.id), eq(metricSnapshots.isBaseline, true)));

    if (baselines.length > 0) {
      await tx.insert(metricSnapshots).values(
        baselines.map((row) => ({
          ...row,
          artistId: artist.id,
          source: "manual" as const,
          isBaseline: true,
        })),
      );
    }
    return artist;
  });
}