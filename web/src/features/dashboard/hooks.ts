import { useAuth } from "@clerk/react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useApi } from "../../lib/api";

export type CampaignStatus = "draft" | "researching" | "drafting" | "active" | "completed";

export type DashboardCampaign = {
  id: string;
  name: string;
  releaseTitle: string;
  coverUrl: string | null;
  status: CampaignStatus;
  contacted: number;
  total: number;
  percent: number;
};

export type DashboardData = {
  rangeDays: number;
  artist: { stageName: string };
  hasReleases: boolean;
  totalCampaigns: number;
  metrics: { activeCampaigns: number; outreachSent: number; replies: number; wins: number };
  trends: { outreachSent: number | null; replies: number | null; wins: number | null };
  funnel: { researched: number; approved: number; sent: number; replied: number; won: number };
  campaigns: DashboardCampaign[];
};

export function useDashboard(days: number) {
  const api = useApi();
  const { userId } = useAuth();

  return useQuery({
    queryKey: ["dashboard", userId, days],
    queryFn: () => api<DashboardData>(`/dashboard?days=${days}`),
    staleTime: 60_000,
    placeholderData: keepPreviousData,
  });
}