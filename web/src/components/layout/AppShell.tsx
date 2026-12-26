import { Bell, ChevronLeft, Menu, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router";
import { LOGO_SRC } from "../../lib/site";
import { AccountMenu } from "./AccountMenu";
import { BottomNav } from "./BottomNav";
import { Sidebar } from "./Sidebar";

function titleFor(pathname: string): string {
  if (pathname === "/app/releases" || pathname.startsWith("/app/releases/")) return "Releases";
  if (pathname === "/app/profile" || pathname.startsWith("/app/profile/")) return "Profile";
  if (pathname === "/app/settings" || pathname.startsWith("/app/settings/")) return "Settings";
  return "Dashboard";
}

export function AppShell() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const isSettings = pathname === "/app/settings" || pathname.startsWith("/app/settings/");

  function handleMobileBack() {
    if (window.history.length > 1) {
      void navigate(-1);
      return;
    }
    void navigate("/app");
  }

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  return (
    <div className="font-ui min-h-screen bg-white text-body xl:grid xl:grid-cols-[260px_minmax(0,1fr)] 2xl:grid-cols-[266px_minmax(0,1fr)]">
      <aside className="hidden border-r border-hairline xl:sticky xl:top-0 xl:block xl:h-screen">
        <Sidebar />
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-40 xl:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-black/40"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-[266px] bg-white shadow-xl">
            <Sidebar onNavigate={() => setDrawerOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-col">
        {isSettings ? (
          <header className="sticky top-0 z-30 grid h-16 grid-cols-[2.5rem_1fr_2.5rem] items-center bg-white px-4 md:hidden">
            <button
              type="button"
              onClick={handleMobileBack}
              aria-label="Go back"
              className="flex h-10 w-10 items-center justify-center rounded-full text-body hover:bg-panel"
            >
              <ChevronLeft size={22} strokeWidth={1.75} aria-hidden="true" />
            </button>
            <p className="text-center text-lg font-semibold leading-6 text-body">
              {pathname.startsWith("/app/settings/account")
                ? "Account"
                : pathname.startsWith("/app/settings/security")
                  ? "Security"
                  : "Settings"}
            </p>
            <span aria-hidden="true" />
          </header>
        ) : null}

        <header
          className={`sticky top-0 z-30 h-16 items-center gap-3 border-b border-hairline bg-white px-4 md:h-20 md:px-8 2xl:h-[100px] 2xl:pl-9 2xl:pr-8 ${
            isSettings ? "hidden md:flex" : "flex"
          }`}
        >
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setDrawerOpen(true)}
            className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-[14px] hover:bg-panel md:flex xl:hidden"
          >
            <Menu size={20} strokeWidth={1.75} aria-hidden="true" />
          </button>

          <Link to="/app" aria-label="Indie dashboard" className="shrink-0 md:hidden">
            <img src={LOGO_SRC} alt="Indie" className="h-8 w-auto" />
          </Link>

          <p className="hidden shrink-0 text-2xl font-semibold leading-8 tracking-[-0.5px] text-body md:block 2xl:text-[28px] 2xl:leading-9">
            {titleFor(pathname)}
          </p>

          <div className="ml-auto flex min-w-0 items-center gap-3 md:gap-5 2xl:gap-7">
            <div className="relative hidden md:block md:w-64 lg:w-[360px] xl:w-[400px] 2xl:w-[430px]">
              <Search
                size={20}
                strokeWidth={1.75}
                aria-hidden="true"
                className="pointer-events-none absolute left-[18px] top-1/2 -translate-y-1/2 text-body"
              />
              <input
                disabled
                type="search"
                aria-label="Search"
                placeholder="Search anything..."
                title="Search is coming soon"
                className="h-11 w-full rounded-[14px] border border-transparent bg-panel pl-[50px] pr-[18px] text-sm font-normal text-body placeholder:text-[#6b6b73] focus:border-outline focus:outline-none disabled:cursor-not-allowed lg:h-12 2xl:h-[52px]"
              />
            </div>

            <div className="flex shrink-0 items-center gap-3 lg:gap-4 2xl:gap-5">
              <button
                type="button"
                disabled
                aria-label="Notifications"
                title="No notifications yet"
                className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-panel text-body transition-colors disabled:cursor-not-allowed lg:h-12 lg:w-12 2xl:h-[52px] 2xl:w-[52px]"
              >
                <Bell size={22} strokeWidth={1.75} aria-hidden="true" />
                <span
                  aria-hidden="true"
                  className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-lemon"
                />
              </button>

              <AccountMenu />
            </div>
          </div>
        </header>

        <main
          className={`flex-1 px-4 pt-4 md:px-8 md:pb-10 md:pt-7 2xl:pb-12 2xl:pl-9 2xl:pr-8 2xl:pt-8 ${
            isSettings ? "pb-8" : "pb-24 pt-6"
          }`}
        >
          <Outlet />
        </main>
      </div>

      {!isSettings && <BottomNav />}
    </div>
  );
}
