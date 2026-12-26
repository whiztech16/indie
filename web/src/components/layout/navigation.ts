import {
  ChartNoAxesColumnIncreasing,
  LayoutGrid,
  Megaphone,
  Music,
  Sparkles,
  UserRound,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  label: string;
  short?: string;
  to?: string;
  end?: boolean;
  icon: LucideIcon;
  beta?: boolean;
  mobile?: boolean;
};

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", short: "Home", to: "/app", end: true, icon: LayoutGrid, mobile: true },
  { label: "Releases", to: "/app/releases", icon: Music, mobile: true },
  { label: "Campaigns", icon: Megaphone, mobile: true },
  { label: "AI Assistant", short: "AI", icon: Sparkles, beta: true, mobile: true },
  { label: "Progress", icon: ChartNoAxesColumnIncreasing, mobile: true },
  { label: "Profile", to: "/app/profile", icon: UserRound },
];