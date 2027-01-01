import { Navigate, Outlet } from "react-router";
import { useMe } from "../../features/auth/hooks";
import { AUTH_MESSAGES } from "../../features/auth/utils";
import { ONBOARDING_PATH } from "../../lib/site";
import { AppShellSkeleton } from "./AppShellSkeleton";
import { ApiError } from "../../lib/api";

// Database-backed gate: only users who finished onboarding get through
export function OnboardedRoute() {
  const { data, error, isPending, refetch } = useMe();

  if (isPending) return <AppShellSkeleton />;
  // A failed background refresh should not unmount a form with unsaved changes.
  if (!data || (error instanceof ApiError && error.status < 500)) {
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

  return <Outlet />;
}
