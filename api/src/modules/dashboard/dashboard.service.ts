import type { Artist } from "@indie/db";
import { FILE_URL_SECONDS, storage } from "../../storage";
import { countReleases } from "../releases/releases.repository";
import {
  countCampaigns,
  countReplies,
  countSentPitches,
  countWins,
  getFunnel,
  listCampaignRows,
} from "./dashboard.repository";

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

  const [
    totalCampaigns,
    activeCampaigns,
    sent,
    sentBefore,
    replies,
    repliesBefore,
    winCount,
    winsBefore,
    funnel,
    rows,
    releaseCount,
  ] = await Promise.all([
    countCampaigns(artist.id, false),
    countCampaigns(artist.id, true),
    countSentPitches(artist.id, from, now),
    countSentPitches(artist.id, previousFrom, from),
    countReplies(artist.id, from, now),
    countReplies(artist.id, previousFrom, from),
    countWins(artist.id, from, now),
    countWins(artist.id, previousFrom, from),
    getFunnel(artist.id),
    listCampaignRows(artist.id, 5),
    countReleases(artist.id),
  ]);

  return {
    rangeDays: days,
    artist: { stageName: artist.stageName },
    hasReleases: releaseCount > 0,
    totalCampaigns,
    metrics: { activeCampaigns, outreachSent: sent, replies, wins: winCount },
    trends: {
      outreachSent: trend(sent, sentBefore),
      replies: trend(replies, repliesBefore),
      wins: trend(winCount, winsBefore),
    },
    funnel,
    campaigns: rows.map((row) => ({
      id: row.id,
      name: row.name,
      releaseTitle: row.releaseTitle,
      // Cover URLs are signed per request and expire after FILE_URL_SECONDS
      coverUrl: row.coverKey ? storage.signedUrl(row.coverKey, FILE_URL_SECONDS) : null,
      status: row.status,
      contacted: row.contacted,
      total: row.total,
      percent: row.total > 0 ? Math.round((row.contacted / row.total) * 100) : 0,
    })),
  };
}