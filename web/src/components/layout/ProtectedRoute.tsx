import { useAuth } from "@clerk/react";
import { Navigate, Outlet, useLocation } from "react-router";
import { AppShellSkeleton } from "./AppShellSkeleton";

export function ProtectedRoute() {
  const { isLoaded, isSignedIn } = useAuth();
  const { pathname } = useLocation();

  if (!isLoaded) {
    return pathname.startsWith("/app") ? <AppShellSkeleton /> : null;
  }
  if (!isSignedIn) return <Navigate to="/login" replace />;
  return <Outlet />;
}
