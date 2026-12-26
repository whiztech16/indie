import { useState } from "react";
import {
  Bell,
  ChevronRight,
  Link2,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { useNavigate } from "react-router";
import { Seo } from "../../../components/Seo";

type SettingKey = "account" | "notifications" | "security" | "connected" | "preferences";

type SettingItem = {
  key: SettingKey;
  label: string;
  description: string;
  icon: LucideIcon;
};

const ITEMS: SettingItem[] = [
  {
    key: "account",
    label: "Account",
    description: "Manage your artist profile and public details.",
    icon: UserRound,
  },
  {
    key: "notifications",
    label: "Notifications",
    description: "Choose what updates and alerts you receive.",
    icon: Bell,
  },
  {
    key: "security",
    label: "Security",
    description: "Keep your account safe and secure.",
    icon: ShieldCheck,
  },
  {
    key: "connected",
    label: "Connected accounts",
    description: "Link your music and social platforms.",
    icon: Link2,
  },
  {
    key: "preferences",
    label: "Preferences",
    description: "Set your default settings and experience.",
    icon: SlidersHorizontal,
  },
];

export function SettingsPage() {
  const navigate = useNavigate();
  const [notice, setNotice] = useState<string | null>(null);

  function handleSelect(item: SettingItem) {
    if (item.key === "account") {
      setNotice(null);
      void navigate("/app/settings/account");
      return;
    }
    if (item.key === "security") {
      setNotice(null);
      void navigate("/app/settings/security");
      return;
    }
    setNotice(`${item.label} settings are coming soon.`);
  }

  return (
    <>
      <Seo title="Settings | Indie" noindex />
      <div className="max-w-5xl">
        {notice && (
          <p
            role="status"
            className="mb-4 rounded-xl bg-panel px-4 py-3 text-sm text-body"
          >
            {notice}
          </p>
        )}

        <ul className="divide-y divide-hairline border-b border-hairline">
          {ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.key}>
                <button
                  type="button"
                  onClick={() => handleSelect(item)}
                  className="group flex w-full cursor-pointer items-center gap-5 px-2 py-6 text-left transition-colors hover:bg-panel/60 md:gap-6 md:px-4 md:py-7"
                >
                  <Icon
                    size={22}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="shrink-0 text-body"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-semibold leading-6 text-body md:text-[18px]">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-sm font-normal leading-5 text-subtle md:text-[15px]">
                      {item.description}
                    </p>
                  </div>
                  <ChevronRight
                    size={20}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="shrink-0 text-body transition-transform group-hover:translate-x-0.5"
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
