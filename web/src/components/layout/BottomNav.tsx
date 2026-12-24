import { Home } from "lucide-react";
import { NavLink } from "react-router";
import { NAV_ITEMS } from "./navigation";

const style = "relative flex h-16 flex-col items-center justify-center gap-1";

export function BottomNav() {
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-hairline bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {NAV_ITEMS.filter((item) => item.mobile).map((item) => {
        const Icon = item.to === "/app" ? Home : item.icon;
        if (!item.to) {
          return (
            <span
              key={item.label}
              aria-disabled="true"
              className={`${style} cursor-not-allowed text-body`}
            >
              <Icon size={21} strokeWidth={1.75} aria-hidden="true" />
              <span className="text-[11px] font-medium">{item.short ?? item.label}</span>
            </span>
          );
        }
        return (
          <NavLink
            key={item.label}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `${style} ${isActive ? "text-black" : "text-body"}`}
          >
            {({ isActive }) => (
              <>
                <Icon size={21} strokeWidth={isActive ? 2 : 1.75} aria-hidden="true" />
                <span className="text-[11px] font-medium">{item.short ?? item.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1.5 h-[3px] w-7 rounded-full bg-black"
                  />
                )}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}
