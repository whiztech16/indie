import type { Artist } from "@indie/db";
import { FILE_URL_SECONDS, storage } from "../../storage";
import { dashboardSummary, listCampaignRows } from "./dashboard.repository";

const DAY_MS = 24 * 60 * 60 * 1000;
const RANGES = [7, 30, 90];

export function parseRange(value: unknown): number {
  const days = Number(value);
  return RANGES.includes(days) ? days : 30;
}

// Returns null when previous is 0 so the UI doesn't show a fake +100% / divide by zero
function trend(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

export async function getDashboard(artist: Artist, days: number) {
  // Compare the last `days` window against the equal-length window right before it
  const now = new Date();
  const from = new Date(now.getTime() - days * DAY_MS);
  const previousFrom = new Date(from.getTime() - days * DAY_MS);

  const {
    totalCampaigns, activeCampaigns, hasReleases, sent, sentBefore, replies, repliesBefore,
    winCount, winsBefore, researched, approved, sentTargets, replied, won,
  } = await dashboardSummary(artist.id, previousFrom, from, now);
  const rows = totalCampaigns ? await listCampaignRows(artist.id, 5) : [];

  return {
    rangeDays: days,
    artist: { stageName: artist.stageName },
    hasReleases,
    totalCampaigns,
    metrics: { activeCampaigns, outreachSent: sent, replies, wins: winCount },
    trends: {
      outreachSent: trend(sent, sentBefore),
      replies: trend(replies, repliesBefore),
      wins: trend(winCount, winsBefore),
    },
    funnel: { researched, approved, sent: sentTargets, replied, won },
    campaigns: await Promise.all(rows.map(async (row) => ({
      id: row.id,
      name: row.name,
      releaseTitle: row.releaseTitle,
      // Cover URLs are signed per request and expire after FILE_URL_SECONDS
      coverUrl: row.coverKey ? await storage.signedUrl(row.coverKey, FILE_URL_SECONDS) : null,
      status: row.status,
      contacted: row.contacted,
      total: row.total,
      percent: row.total > 0 ? Math.round((row.contacted / row.total) * 100) : 0,
    }))),
  };
}