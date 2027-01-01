import { and, campaigns, db, desc, eq, pitches, releases, sql, targetEvents, targets, wins } from "@indie/db";

type Summary = {
  totalCampaigns: number;
  activeCampaigns: number;
  hasReleases: boolean;
  sent: number;
  sentBefore: number;
  replies: number;
  repliesBefore: number;
  winCount: number;
  winsBefore: number;
  researched: number;
  approved: number;
  sentTargets: number;
  replied: number;
  won: number;
};

// Aggregate each source separately so multiple events for one target cannot multiply pitch or win counts.
export async function dashboardSummary(artistId: string, previous: Date, from: Date, to: Date) {
  const start = previous.toISOString();
  const split = from.toISOString();
  const end = to.toISOString();
  const { rows } = await db.execute<Summary>(sql`
    with owned as (
      select id, status from ${campaigns} where artist_id = ${artistId}
    ), audience as (
      select t.id from ${targets} t join owned c on c.id = t.campaign_id
    ), outreach as (
      select count(*) filter (where sent_at >= ${split} and sent_at < ${end})::int as sent,
             count(*) filter (where sent_at >= ${start} and sent_at < ${split})::int as "sentBefore",
             count(distinct target_id) filter (where status in ('approved', 'sent'))::int as approved,
             count(distinct target_id) filter (where sent_at is not null)::int as "sentTargets"
      from ${pitches} p join audience a on a.id = p.target_id
    ), responses as (
      select count(*) filter (where created_at >= ${split} and created_at < ${end})::int as replies,
             count(*) filter (where created_at >= ${start} and created_at < ${split})::int as "repliesBefore",
             count(distinct target_id)::int as replied
      from ${targetEvents} e join audience a on a.id = e.target_id where e.type = 'reply'
    ), outcomes as (
      select count(*) filter (where occurred_at >= ${split} and occurred_at < ${end})::int as "winCount",
             count(*) filter (where occurred_at >= ${start} and occurred_at < ${split})::int as "winsBefore",
             count(distinct target_id)::int as won
      from ${wins} w join owned c on c.id = w.campaign_id
    )
    select exists(select 1 from ${releases} where artist_id = ${artistId}) as "hasReleases",
           (select count(*)::int from owned) as "totalCampaigns",
           (select count(*)::int from owned where status in ('researching','drafting','active')) as "activeCampaigns",
           (select count(*)::int from audience) as researched,
           outreach.*, responses.*, outcomes.*
    from outreach cross join responses cross join outcomes
  `);
  if (!rows[0]) throw new Error("Missing dashboard summary");
  return rows[0];
}

export function listCampaignRows(artistId: string, limit: number) {
  return db
    .select({
      id: campaigns.id,
      name: campaigns.name,
      status: campaigns.status,
      releaseTitle: releases.title,
      coverKey: releases.coverKey,
      total: sql<number>`count(${targets.id})::int`,
      contacted: sql<number>`count(*) filter (where ${targets.status} in ('sent','followed_up','replied','won','declined','no_response'))::int`,
    })
    .from(campaigns)
    .innerJoin(releases, and(eq(campaigns.releaseId, releases.id), eq(releases.artistId, artistId)))
    .leftJoin(targets, eq(targets.campaignId, campaigns.id))
    .where(eq(campaigns.artistId, artistId))
    .groupBy(campaigns.id, releases.id)
    .orderBy(desc(campaigns.createdAt))
    .limit(limit);
}
