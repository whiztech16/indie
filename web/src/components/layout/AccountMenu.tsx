import { useAuth, useUser } from "@clerk/react";
import { LogOut, Settings, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { useProfile } from "../../features/profile/hooks";

export function AccountMenu() {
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

  function renderAvatar(sizeClass: string) {
    if (photoUrl) {
      return (
        <img
          src={photoUrl}
          alt={name}
          className={`${sizeClass} rounded-full object-cover`}
        />
      );
    }
    return (
      <span
        aria-hidden="true"
        className={`${sizeClass} flex items-center justify-center rounded-full bg-black text-sm font-semibold text-white`}
      >
        {initial}
      </span>
    );
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label="Account menu"
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex h-10 w-10 cursor-pointer items-center justify-center overflow-hidden rounded-full ring-offset-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black lg:h-11 lg:w-11"
      >
        {renderAvatar("h-full w-full")}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-hairline bg-white shadow-lg"
        >
          <div className="flex items-center gap-3 border-b border-hairline px-4 py-3.5">
            {renderAvatar("h-10 w-10 shrink-0")}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-body">{name}</p>
              {email && <p className="truncate text-xs text-subtle">{email}</p>}
            </div>
          </div>

          <div className="py-1.5">
            <Link
              to="/app/profile"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-body transition-colors hover:bg-panel"
            >
              <UserRound size={16} strokeWidth={1.75} aria-hidden="true" />
              Profile
            </Link>
            <Link
              to="/app/settings"
              role="menuitem"
              onClick={() => setOpen(false)}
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
    </div>
  );
}
