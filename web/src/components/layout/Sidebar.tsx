import { Settings } from "lucide-react";
import { Link, NavLink } from "react-router";
import { LOGO_SRC } from "../../lib/site";
import { NAV_ITEMS, type NavItem } from "./navigation";

const base =
  "flex h-12 items-center gap-3.5 rounded-[14px] px-4 text-[15px] font-medium leading-6 transition-colors 2xl:h-[52px] 2xl:gap-4 2xl:px-[18px] 2xl:text-base";

function SidebarItem({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  const Icon = item.icon;
  const content = (
    <>
      <Icon size={22} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
      <span className="whitespace-nowrap">{item.label}</span>
      {item.beta && (
        <span className="ml-1 shrink-0 rounded-md bg-lemon-soft px-2 py-0.5 text-xs font-medium leading-4 text-lemon-dark">
          Beta
        </span>
      )}
    </>
  );

  if (!item.to) {
    return (
      <span
        aria-disabled="true"
        title="Coming soon"
        className={`${base} cursor-not-allowed text-body`}
      >
        {content}
      </span>
    );
  }

  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      className={({ isActive }) =>
        `${base} ${isActive ? "bg-black text-white" : "text-body hover:bg-panel"}`
      }
    >
      {content}
    </NavLink>
  );
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col bg-white px-5 pb-8 2xl:px-6 2xl:pb-12">
      <div className="flex h-20 items-center px-4 2xl:h-[100px] 2xl:px-[18px]">
        <Link to="/app" onClick={onNavigate} aria-label="Indie dashboard">
          <img src={LOGO_SRC} alt="Indie" className="h-9 w-auto" />
        </Link>
      </div>

      <nav className="mt-4 flex flex-col gap-2 2xl:mt-[30px] 2xl:gap-2.5" aria-label="App">
        {NAV_ITEMS.map((item) => (
          <SidebarItem key={item.label} item={item} onNavigate={onNavigate} />
        ))}
      </nav>

      <NavLink
        to="/app/settings"
        end
        onClick={onNavigate}
        className={({ isActive }) =>
          `${base} mt-auto ${isActive ? "bg-black text-white" : "text-body hover:bg-panel"}`
        }
      >
        <Settings size={22} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
        Settings
      </NavLink>
    </div>
  );
}
