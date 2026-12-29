import { useAuth, useUser } from "@clerk/react";
import { ChevronUp, LogOut, Settings, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router";
import { useProfile } from "../../features/profile/hooks";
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
        `${base} ${isActive ? "bg-lemon-soft font-semibold text-body" : "text-body hover:bg-panel"}`
      }
    >
      {content}
    </NavLink>
  );
}

function SidebarAccount({ onNavigate }: { onNavigate?: () => void }) {
  const { signOut } = useAuth();
  const { user } = useUser();
  const { data: profile } = useProfile();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const name = profile?.stageName || user?.fullName || "Artist";
  const email = user?.primaryEmailAddress?.emailAddress ?? "";
  const initial = (name.trim().charAt(0) || email.charAt(0) || "A").toUpperCase();
  const photoUrl = profile?.photoUrl ?? null;

  useEffect(() => {
    if (!open) return;

    function handleClick(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative mt-2 pt-1">
      {open && (
        <div
          role="menu"
          className="absolute inset-x-0 bottom-full z-50 mb-2 overflow-hidden rounded-2xl border border-hairline bg-white shadow-lg"
        >
          <div className="py-1.5">
            <Link
              to="/app/profile"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onNavigate?.();
              }}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-body transition-colors hover:bg-panel"
            >
              <UserRound size={16} strokeWidth={1.75} aria-hidden="true" />
              Profile
            </Link>
            <Link
              to="/app/settings"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onNavigate?.();
              }}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-body transition-colors hover:bg-panel"
            >
              <Settings size={16} strokeWidth={1.75} aria-hidden="true" />
              Settings
            </Link>
          </div>
          <div className="border-t border-hairline py-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                void signOut({ redirectUrl: "/login" });
              }}
              className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm text-body transition-colors hover:bg-panel"
            >
              <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex w-full cursor-pointer items-center gap-3 rounded-[14px] px-2 py-2 text-left transition-colors hover:bg-panel"
      >
        {photoUrl ? (
          <img src={photoUrl} alt={name} className="h-9 w-9 shrink-0 rounded-full object-cover" />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black text-sm font-semibold text-white"
          >
            {initial}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold leading-5 text-body">{name}</p>
          <p className="truncate text-xs leading-4 text-subtle">Artist</p>
        </div>
        <ChevronUp
          size={16}
          strokeWidth={1.75}
          aria-hidden="true"
          className={`shrink-0 text-subtle transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
    </div>
  );
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col bg-white px-5 pb-4 2xl:px-6 2xl:pb-6">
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

      <div className="mt-auto border-t border-hairline pt-3">
        <NavLink
          to="/app/settings"
          end
          onClick={onNavigate}
          className={({ isActive }) =>
            `${base} ${isActive ? "bg-lemon-soft font-semibold text-body" : "text-body hover:bg-panel"}`
          }
        >
          <Settings size={22} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
          Settings
        </NavLink>

        <SidebarAccount onNavigate={onNavigate} />
      </div>
    </div>
  );
}
