import { Megaphone, Music, Plus } from "lucide-react";
import { Link } from "react-router";
import { buttonClass } from "../../../components/ui/buttonClass";
import type { CampaignStatus, DashboardCampaign, DashboardData } from "../hooks";
import { EmptyState } from "./EmptyState";
import { NewCampaignButton } from "./NewCampaignButton";

const STATUS: Record<CampaignStatus, { label: string; chip: string; dot: string }> = {
  draft: { label: "Draft", chip: "bg-panel text-body", dot: "bg-[#9ca3af]" },
  researching: { label: "Researching", chip: "bg-lemon-soft text-lemon-dark", dot: "bg-lemon-dark" },
  drafting: { label: "Drafting", chip: "bg-lemon-soft text-lemon-dark", dot: "bg-lemon-dark" },
  active: { label: "Running", chip: "bg-lemon-soft text-lemon-dark", dot: "bg-lemon-dark" },
  completed: { label: "Completed", chip: "bg-panel text-body", dot: "bg-[#6b7280]" },
};

const GRID =
  "grid items-center gap-3 grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1.4fr)_auto_minmax(5rem,1fr)] md:gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto_minmax(6rem,1fr)]";

function CampaignRow({ campaign }: { campaign: DashboardCampaign }) {
  const status = STATUS[campaign.status];

  return (
    <li className={`${GRID} min-h-16 border-b border-hairline py-3 last:border-b-0`}>
      <div className="flex min-w-0 items-center gap-3">
        {campaign.coverUrl ? (
          <img src={campaign.coverUrl} alt="" className="h-10 w-10 shrink-0 rounded-md object-cover" />
        ) : (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-panel">
            <Music size={18} strokeWidth={1.75} aria-hidden="true" />
          </span>
        )}
        <span className="max-sm:[overflow-wrap:anywhere] sm:truncate text-sm font-medium">{campaign.name}</span>
      </div>
      <span className="hidden truncate text-sm text-subtle md:block">{campaign.releaseTitle}</span>
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${status.chip}`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
        {status.label}
      </span>
      <div className="max-sm:col-span-full" title={`${campaign.contacted} of ${campaign.total} targets contacted`}>
        <p className="text-sm">{campaign.percent}%</p>
        <div className="mt-1 h-2 rounded-full bg-hairline">
          <div
            className="h-2 rounded-full bg-lemon"
            style={{ width: `${campaign.percent}%` }}
            role="progressbar"
            aria-valuenow={campaign.percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${campaign.name} progress`}
          />
        </div>
      </div>
    </li>
  );
}

export function CampaignsCard({ data }: { data: DashboardData }) {
  return (
    <section
      className="flex min-h-[320px] flex-col rounded-xl border border-hairline bg-white p-5 md:rounded-2xl md:p-6 2xl:min-h-[378px] 2xl:rounded-[20px]"
      aria-labelledby="campaigns-heading"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 md:gap-4">
        <h2
          id="campaigns-heading"
          className="text-lg font-semibold leading-7 tracking-[-0.5px] text-body md:text-xl 2xl:text-2xl 2xl:leading-8"
        >
          Campaigns
        </h2>
        {data.campaigns.length > 0 && (
          <span className="rounded-[10px] bg-panel px-3 py-2 text-sm font-medium">All campaigns</span>
        )}
      </div>

      {data.campaigns.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No campaigns yet"
          description="Create a campaign to start promoting your music and reach the right audience."
          action={
            data.hasReleases ? (
              <NewCampaignButton variant="outline" />
            ) : (
              <Link to="/app/releases/new" className={buttonClass("outline")}>
                <Plus size={18} strokeWidth={1.75} aria-hidden="true" />
                Add your first release
              </Link>
            )
          }
        />
      ) : (
        <div className="mt-4">
          <div className={`${GRID} border-b border-hairline pb-3 text-xs font-medium text-subtle`}>
            <span>Campaign</span>
            <span className="hidden md:block">Release</span>
            <span>Status</span>
            <span className="hidden sm:block">Progress</span>
          </div>
          <ul>
            {data.campaigns.map((campaign) => (
              <CampaignRow key={campaign.id} campaign={campaign} />
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
