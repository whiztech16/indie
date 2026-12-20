import { useAuth } from "@clerk/react";
import { Navigate, Outlet } from "react-router";
import { useMe } from "../../features/auth/hooks";
import { AUTH_MESSAGES } from "../../features/auth/utils";
import { ONBOARDING_PATH } from "../../lib/site";

// Database-backed gate: only users who finished onboarding get through
export function OnboardedRoute() {
  const { data, error, isPending, refetch } = useMe();
  const { signOut } = useAuth();

  if (isPending) return null;
  if (error || !data) {
    return (
      <div className="p-8">
        <p role="alert" className="text-sm text-red-600">
          {AUTH_MESSAGES.generic}
        </p>
        <button
          type="button"
          onClick={() => {
            void refetch();
          }}
          className="mt-3 text-sm font-medium underline"
        >
          Try again
        </button>
      </div>
    );
  }
  if (!data.onboardingComplete) return <Navigate to={ONBOARDING_PATH} replace />;

  return (
    <>
      {/* Temporary: remove once the dashboard has its own account menu */}
      <button
        type="button"
        onClick={() => {
          void signOut({ redirectUrl: "/login" });
        }}
        className="fixed right-4 top-4 z-50 rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-900 shadow-sm hover:bg-stone-50"
      >
        Sign out
      </button>
      <Outlet />
    </>
  );
}