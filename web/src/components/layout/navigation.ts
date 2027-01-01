import {
  ChartNoAxesColumnIncreasing,
  LayoutGrid,
  Megaphone,
  Music,
  Send,
  Sparkles,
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
  { label: "Outreach", to: "/app/outreach", icon: Send },
  { label: "AI Assistant", short: "AI", icon: Sparkles, beta: true, mobile: true },
  { label: "Progress", icon: ChartNoAxesColumnIncreasing, mobile: true },
];