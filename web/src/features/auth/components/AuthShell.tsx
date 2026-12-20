import { useAuth } from "@clerk/react";
import { createContext, useCallback, useContext, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router";
import { AuthLayout } from "./AuthLayout";

const SWITCH = [
  { path: "/login", label: "Sign Up", to: "/signup" },
  { path: "/signup", label: "Sign In", to: "/login" },
  { path: "/forgot-password", label: "Sign In", to: "/login" },
];

export type AuthNav = {
  back?: () => void;
  forward?: () => void;
  hideBack?: boolean;
  showForward?: boolean;
};

type SetNav = (nav?: AuthNav) => void;

const NavContext = createContext<SetNav | undefined>(undefined);

export function useAuthShellNav() {
  return useContext(NavContext);
}

export function AuthShell() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const [nav, setNavState] = useState<AuthNav | undefined>(undefined);
  const entry = SWITCH.find((item) => pathname.startsWith(item.path));

  const setNav = useCallback<SetNav>((next) => setNavState(next), []);

  function handleBack() {
    if (nav?.back) {
      nav.back();
      return;
    }
    if (pathname.startsWith("/forgot-password")) {
      void navigate("/login");
      return;
    }
    void navigate("/");
  }

  // Signed-in users on onboarding get a way back to the login page
  const signOutAction = (
    <button
      type="button"
      onClick={() => {
        void signOut({ redirectUrl: "/login" });
      }}
      className="text-sm font-medium"
    >
      Sign out
    </button>
  );

  const switchAction = entry ? (
    <Link to={entry.to} className="flex items-center gap-2 text-sm font-medium">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5.5 20a6.5 6.5 0 0 1 13 0" />
      </svg>
      {entry.label}
    </Link>
  ) : null;

  const action = pathname.startsWith("/onboarding") ? signOutAction : switchAction;

  return (
    <NavContext.Provider value={setNav}>
      <AuthLayout
        action={action}
        onBack={handleBack}
        hideBack={nav?.hideBack}
        showForward={nav?.showForward}
        onForward={nav?.forward}
      >
        <Outlet />
      </AuthLayout>
    </NavContext.Provider>
  );
}
