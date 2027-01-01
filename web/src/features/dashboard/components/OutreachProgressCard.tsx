import { ChartNoAxesColumnIncreasing, Plus, Send } from "lucide-react";
import { Link } from "react-router";
import { buttonClass } from "../../../components/ui/buttonClass";
import type { DashboardData } from "../hooks";
import { EmptyState } from "./EmptyState";

const STAGES = [
  { key: "researched", label: "Researched" },
  { key: "approved", label: "Approved" },
  { key: "sent", label: "Sent" },
  { key: "replied", label: "Replied" },
  { key: "won", label: "Won" },
] as const;

const TICKS = [100, 80, 60, 40, 20, 0];
const SHADES = [1, 0.85, 0.7, 0.55, 0.4];

export function OutreachProgressCard({ data }: { data: DashboardData }) {
  const { funnel } = data;
  const total = funnel.researched;

  const summary = STAGES.map(({ key, label }) => `${label}: ${funnel[key]}`).join(", ");

  return (
    <section
      className="flex min-h-[320px] flex-col rounded-xl border border-hairline bg-white p-5 md:rounded-2xl md:p-6 2xl:min-h-[378px] 2xl:rounded-[20px]"
      aria-labelledby="outreach-heading"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 md:gap-4">
        <h2
          id="outreach-heading"
          className="text-lg font-semibold leading-7 tracking-[-0.5px] text-body md:text-xl 2xl:text-2xl 2xl:leading-8"
        >
          Outreach Progress
        </h2>
        {total > 0 && (
          <span className="rounded-[10px] bg-panel px-3 py-2 text-sm font-medium">All campaigns</span>
        )}
      </div>

      {total === 0 ? (
        <EmptyState
          icon={ChartNoAxesColumnIncreasing}
          title="No outreach data yet"
          description="Send outreach through a campaign to see your progress here."
          action={
            data.hasReleases ? (
              <button
                type="button"
                disabled
                title="Outreach is coming next"
                className={buttonClass("outline")}
              >
                <Send size={18} strokeWidth={1.75} aria-hidden="true" />
                New outreach
              </button>
            ) : (
              <Link to="/app/releases/new" className={buttonClass("outline")}>
                <Plus size={18} strokeWidth={1.75} aria-hidden="true" />
                Add your first release
              </Link>
            )
          }
        />
      ) : (
        <>
          <div className="mt-6 flex gap-3" role="img" aria-label={`Outreach funnel. ${summary}`}>
            <div className="hidden h-[200px] flex-col justify-between text-xs text-subtle sm:flex" aria-hidden="true">
              {TICKS.map((tick) => (
                <span key={tick}>{tick}</span>
              ))}
            </div>
            <div className="grid flex-1 gap-4 sm:grid-cols-5 sm:gap-2 md:gap-3">
              {STAGES.map((stage, index) => {
                const value = funnel[stage.key];
                const percent = Math.round((value / total) * 100);
                return (
                  <div key={stage.key} className="grid grid-cols-[1fr_auto] items-center sm:flex sm:flex-col">
                    <div className="col-span-full row-start-2 mt-1 flex h-3 w-full items-end rounded-lg bg-panel/60 sm:mt-0 sm:h-[200px]">
                      <div
                        className="h-full w-[var(--bar)] rounded-lg bg-lemon sm:h-[var(--bar)] sm:w-full"
                        style={{
                          "--bar": `${percent}%`,
                          minWidth: value > 0 ? 4 : 0,
                          minHeight: value > 0 ? 4 : 0,
                          opacity: SHADES[index],
                        } as React.CSSProperties}
                        title={`${stage.label}: ${value} of ${total} researched targets`}
                      />
                    </div>
                    <p className="text-sm font-medium sm:mt-2">{percent}%</p>
                    <p className="text-xs text-subtle max-sm:order-first">{stage.label}</p>
                  </div>
                );
              })}
            </div>
          </div>
          <p className="mt-4 text-xs text-subtle">
            Share of researched targets that reached each stage, across all campaigns.
          </p>
        </>
      )}
    </section>
  );
}
