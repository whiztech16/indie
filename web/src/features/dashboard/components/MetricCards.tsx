import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Layers,
  MessageCircle,
  Send,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import type { DashboardData } from "../hooks";

type CardProps = {
  label: string;
  icon: LucideIcon;
  value: number;
  trend: number | null;
  empty: boolean;
};

function TrendChip({ value }: { value: number }) {
  const up = value > 0;
  const Arrow = up ? ArrowUp : ArrowDown;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
        up ? "bg-lemon-soft text-lemon-dark" : "bg-danger-soft text-danger"
      }`}
    >
      <Arrow size={12} strokeWidth={2} aria-hidden="true" />
      {Math.abs(value)}%
    </span>
  );
}

function MetricCard({ label, icon: Icon, value, trend, empty }: CardProps) {
  return (
    <div className="flex min-h-[140px] flex-col justify-between rounded-xl border border-hairline bg-white p-4 md:min-h-[156px] md:rounded-2xl md:p-5 2xl:min-h-[170px] 2xl:rounded-[20px] 2xl:p-6">
      <div className="flex flex-wrap items-start justify-between gap-1">
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-xl 2xl:h-[46px] 2xl:w-[46px] ${
            empty ? "bg-panel text-body" : "bg-lemon-soft text-lemon-dark"
          }`}
        >
          <Icon size={22} strokeWidth={1.75} aria-hidden="true" className="2xl:h-[26px] 2xl:w-[26px]" />
        </span>
        {!empty && trend !== null && trend !== 0 && <TrendChip value={trend} />}
      </div>
      <div className="mt-3">
        <p className="max-sm:min-h-10 text-sm font-normal leading-5 text-subtle 2xl:text-base 2xl:leading-6">
          {label}
        </p>
        <p className="mt-1 [overflow-wrap:anywhere] text-[28px] font-semibold leading-9 text-body 2xl:mt-2 2xl:text-[32px] 2xl:leading-10">
          {empty ? <span aria-label="No data yet">—</span> : value}
        </p>
      </div>
    </div>
  );
}

type Props = {
  data: DashboardData;
  days: number;
  onDaysChange: (days: number) => void;
};

export function MetricCards({ data, days, onDaysChange }: Props) {
  const empty = data.totalCampaigns === 0;
  const { metrics, trends } = data;

  return (
    <section aria-labelledby="overview-heading">
      <div className="flex flex-wrap items-center justify-between gap-2 md:gap-4">
        <h2
          id="overview-heading"
          className="text-lg font-semibold leading-7 tracking-[-0.5px] text-body md:text-xl 2xl:text-2xl 2xl:leading-8"
        >
          Overview
        </h2>
        <div className="relative">
          <select
            aria-label="Date range"
            value={days}
            onChange={(event) => onDaysChange(Number(event.target.value))}
            className="h-[42px] min-w-[144px] cursor-pointer appearance-none rounded-2xl bg-panel pl-[18px] pr-10 text-sm font-medium leading-5 text-body focus:outline-none focus:ring-1 focus:ring-outline 2xl:h-[46px] 2xl:w-[156px]"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
          <ChevronDown
            size={16}
            strokeWidth={2}
            aria-hidden="true"
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-body"
          />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4 2xl:gap-[18px]">
        <MetricCard label="Active campaigns" icon={Layers} value={metrics.activeCampaigns} trend={null} empty={empty} />
        <MetricCard label="Outreach sent" icon={Send} value={metrics.outreachSent} trend={trends.outreachSent} empty={empty} />
        <MetricCard label="Replies" icon={MessageCircle} value={metrics.replies} trend={trends.replies} empty={empty} />
        <MetricCard label="Wins" icon={Trophy} value={metrics.wins} trend={trends.wins} empty={empty} />
      </div>
    </section>
  );
}
