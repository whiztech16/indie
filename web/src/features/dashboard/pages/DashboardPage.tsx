import { useState } from "react";
import { Seo } from "../../../components/Seo";
import { buttonClass } from "../../../components/ui/buttonClass";
import { CampaignsCard } from "../components/CampaignsCard";
import { DashboardSkeleton } from "../components/DashboardSkeleton";
import { MetricCards } from "../components/MetricCards";
import { OutreachProgressCard } from "../components/OutreachProgressCard";
import { WelcomeSection } from "../components/WelcomeSection";
import { useDashboard } from "../hooks";

export function DashboardPage() {
  const [days, setDays] = useState(30);
  const { data, error, isPending, refetch } = useDashboard(days);

  if (isPending) return <DashboardSkeleton />;

  if (error || !data) {
    return (
      <div role="alert" className="py-10">
        <p>Something went wrong. Please try again.</p>
        <button
          type="button"
          onClick={() => {
            void refetch();
          }}
          className={`${buttonClass("outline")} mt-4`}
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <>
      <Seo title="Dashboard | Indie" noindex />
      <div className="space-y-6 md:space-y-8 2xl:space-y-9">
        <WelcomeSection name={data.artist.stageName} />
        <MetricCards data={data} days={days} onDaysChange={setDays} />
        <div className="grid gap-4 md:gap-5 xl:grid-cols-2 2xl:gap-[26px]">
          <CampaignsCard data={data} />
          <OutreachProgressCard data={data} />
        </div>
      </div>
    </>
  );
}