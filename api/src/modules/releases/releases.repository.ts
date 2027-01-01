import { and, campaigns, db, desc, eq, releases, sql } from "@indie/db";
import type { Release } from "@indie/db";

export type NewRelease = typeof releases.$inferInsert;

export async function listReleases(artistId: string): Promise<Release[]> {
  return db
    .select()
    .from(releases)
    .where(eq(releases.artistId, artistId))
    .orderBy(desc(releases.createdAt));
}

export async function findRelease(artistId: string, id: string): Promise<Release | undefined> {
  const [row] = await db
    .select()
    .from(releases)
    .where(and(eq(releases.id, id), eq(releases.artistId, artistId)));
  return row;
}

export async function insertRelease(values: NewRelease): Promise<Release> {
  const [row] = await db.insert(releases).values(values).returning();
  if (!row) throw new Error("Release missing after insert");
  return row;
}

export async function updateRelease(
  artistId: string,
  id: string,
  changes: Partial<NewRelease>,
  expected?: { field: "coverKey" | "snippetKey" | "videoSnippetKey"; value: string | null },
): Promise<Release | undefined> {
  const [row] = await db
    .update(releases)
    .set(changes)
    .where(and(
      eq(releases.id, id),
      eq(releases.artistId, artistId),
      expected ? sql`${releases[expected.field]} is not distinct from ${expected.value}` : undefined,
    ))
    .returning();
  return row;
}

export async function deleteRelease(artistId: string, id: string): Promise<void> {
  await db.delete(releases).where(and(eq(releases.id, id), eq(releases.artistId, artistId)));
}

export async function countReleases(artistId: string): Promise<number> {
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(releases)
    .where(eq(releases.artistId, artistId));
  return row?.count ?? 0;
}

export async function countCampaigns(releaseId: string): Promise<number> {
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(campaigns)
    .where(eq(campaigns.releaseId, releaseId));
  return row?.count ?? 0;
}
