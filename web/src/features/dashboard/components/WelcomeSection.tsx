import { Plus } from "lucide-react";
import { Link } from "react-router";
import { buttonClass } from "../../../components/ui/buttonClass";
import { NewCampaignButton } from "./NewCampaignButton";

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function WelcomeSection({ name }: { name: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-white md:min-h-[180px] 2xl:min-h-[200px]">
      <svg
        viewBox="0 0 700 240"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 -z-10 h-44 w-[75%] sm:w-[60%] md:top-4 md:h-[190px] 2xl:top-6 2xl:h-[200px] 2xl:w-[680px]"
      >
        <defs>
          <linearGradient id="indie-wave" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E4F9B8" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#EFFBD7" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0 185 C180 185 340 20 480 20 C570 20 620 90 700 90 L700 240 L0 240 Z"
          fill="url(#indie-wave)"
        />
      </svg>

      <div className="relative z-10">
        <h1 className="[overflow-wrap:anywhere] text-2xl font-bold leading-8 tracking-[-0.75px] text-body md:text-[32px] md:leading-10 2xl:text-[36px] 2xl:leading-[44px] 2xl:tracking-[-1px]">
          {greeting()}, {name}.
        </h1>
        <p className="mt-2 text-base font-normal leading-6 text-subtle md:text-lg 2xl:text-[22px] 2xl:leading-[30px]">
          Your music. Our promotion. Greater reach.
        </p>
        <div className="mt-[22px] grid gap-3 min-[360px]:grid-cols-2 sm:flex sm:flex-wrap max-sm:[&>*]:h-auto max-sm:[&>*]:min-h-11 max-sm:[&>*]:gap-1.5 max-sm:[&>*]:px-2 max-sm:[&_svg]:size-5 md:gap-4 2xl:gap-[18px]">
          <Link to="/app/releases/new" className={buttonClass("primary")}>
            <Plus size={22} strokeWidth={2} aria-hidden="true" className="2xl:h-6 2xl:w-6" />
            Add release
          </Link>
          <NewCampaignButton variant="secondary" />
        </div>
      </div>
    </section>
  );
}
