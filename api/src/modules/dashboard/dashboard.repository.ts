import {
  and,
  campaigns,
  db,
  desc,
  eq,
  gte,
  inArray,
  isNotNull,
  lt,
  pitches,
  releases,
  sql,
  targetEvents,
  targets,
  wins,
} from "@indie/db";

// Draft and completed campaigns are excluded from the active count
const ACTIVE_STATUSES = ["researching", "drafting", "active"] as const;
const count = sql<number>`count(*)::int`;

export type Funnel = {
  researched: number;
  approved: number;
  sent: number;
  replied: number;
  won: number;
};

export async function countCampaigns(artistId: string, activeOnly: boolean): Promise<number> {
  const [row] = await db
    .select({ count })
    .from(campaigns)
    .where(
      activeOnly
        ? and(eq(campaigns.artistId, artistId), inArray(campaigns.status, [...ACTIVE_STATUSES]))
        : eq(campaigns.artistId, artistId),
    );
  return row?.count ?? 0;
}

export async function countSentPitches(artistId: string, from: Date, to: Date): Promise<number> {
  const [row] = await db
    .select({ count })
    .from(pitches)
    .innerJoin(targets, eq(pitches.targetId, targets.id))
    .innerJoin(campaigns, eq(targets.campaignId, campaigns.id))
    .where(and(eq(campaigns.artistId, artistId), gte(pitches.sentAt, from), lt(pitches.sentAt, to)));
  return row?.count ?? 0;
}

export async function countReplies(artistId: string, from: Date, to: Date): Promise<number> {
  const [row] = await db
    .select({ count })
    .from(targetEvents)
    .innerJoin(targets, eq(targetEvents.targetId, targets.id))
    .innerJoin(campaigns, eq(targets.campaignId, campaigns.id))
    .where(
      and(
        eq(campaigns.artistId, artistId),
        eq(targetEvents.type, "reply"),
        gte(targetEvents.createdAt, from),
        lt(targetEvents.createdAt, to),
      ),
    );
  return row?.count ?? 0;
}

export async function countWins(artistId: string, from: Date, to: Date): Promise<number> {
  const [row] = await db
    .select({ count })
    .from(wins)
    .innerJoin(campaigns, eq(wins.campaignId, campaigns.id))
    .where(and(eq(campaigns.artistId, artistId), gte(wins.occurredAt, from), lt(wins.occurredAt, to)));
  return row?.count ?? 0;
}

// All-time funnel counted per distinct target so follow-ups/regenerated pitches don't double count
export async function getFunnel(artistId: string): Promise<Funnel> {
  const [researched, approved, sent, replied, won] = await Promise.all([
    db
      .select({ count })
      .from(targets)
      .innerJoin(campaigns, eq(targets.campaignId, campaigns.id))
      .where(eq(campaigns.artistId, artistId)),
    db
      .select({ count: sql<number>`count(distinct ${pitches.targetId})::int` })
      .from(pitches)
      .innerJoin(targets, eq(pitches.targetId, targets.id))
      .innerJoin(campaigns, eq(targets.campaignId, campaigns.id))
      .where(and(eq(campaigns.artistId, artistId), inArray(pitches.status, ["approved", "sent"]))),
    db
      .select({ count: sql<number>`count(distinct ${pitches.targetId})::int` })
      .from(pitches)
      .innerJoin(targets, eq(pitches.targetId, targets.id))
      .innerJoin(campaigns, eq(targets.campaignId, campaigns.id))
      .where(and(eq(campaigns.artistId, artistId), isNotNull(pitches.sentAt))),
    db
      .select({ count: sql<number>`count(distinct ${targetEvents.targetId})::int` })
      .from(targetEvents)
      .innerJoin(targets, eq(targetEvents.targetId, targets.id))
      .innerJoin(campaigns, eq(targets.campaignId, campaigns.id))
      .where(and(eq(campaigns.artistId, artistId), eq(targetEvents.type, "reply"))),
    db
      .select({ count: sql<number>`count(distinct ${wins.targetId})::int` })
      .from(wins)
      .innerJoin(campaigns, eq(wins.campaignId, campaigns.id))
      .where(and(eq(campaigns.artistId, artistId), isNotNull(wins.targetId))),
  ]);

  return {
    researched: researched[0]?.count ?? 0,
    approved: approved[0]?.count ?? 0,
    sent: sent[0]?.count ?? 0,
    replied: replied[0]?.count ?? 0,
    won: won[0]?.count ?? 0,
  };
}

export async function listCampaignRows(artistId: string, limit: number) {
  const rows = await db
    .select({
      id: campaigns.id,
      name: campaigns.name,
      status: campaigns.status,
      releaseTitle: releases.title,
      coverKey: releases.coverKey,
    })
    .from(campaigns)
    .innerJoin(releases, eq(campaigns.releaseId, releases.id))
    .where(eq(campaigns.artistId, artistId))
    .orderBy(desc(campaigns.createdAt))
    .limit(limit);

  if (rows.length === 0) return [];

  // Fetch target totals in one grouped query instead of one query per campaign
  const counts = await db
    .select({
      campaignId: targets.campaignId,
      total: sql<number>`count(*)::int`,
      contacted: sql<number>`count(*) filter (where ${targets.status} in ('sent','followed_up','replied','won','declined','no_response'))::int`,
    })
    .from(targets)
    .where(
      inArray(
        targets.campaignId,
        rows.map((row) => row.id),
      ),
    )
    .groupBy(targets.campaignId);

  return rows.map((row) => {
    const found = counts.find((item) => item.campaignId === row.id);
    return { ...row, total: found?.total ?? 0, contacted: found?.contacted ?? 0 };
  });
}