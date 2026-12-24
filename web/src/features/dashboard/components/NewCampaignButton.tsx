import { Megaphone } from "lucide-react";
import { buttonClass } from "../../../components/ui/buttonClass";

export function NewCampaignButton({ variant }: { variant: "secondary" | "outline" }) {
  return (
    <button
      type="button"
      disabled
      title="Campaigns are coming next"
      className={buttonClass(variant)}
    >
      <Megaphone size={22} strokeWidth={1.75} aria-hidden="true" className="2xl:h-6 2xl:w-6" />
      New campaign
    </button>
  );
}
