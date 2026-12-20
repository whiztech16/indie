import { useAuth } from "@clerk/react";
import { Navigate } from "react-router";

export function RedirectIfSignedIn({ to }: { to: string }) {
  const { isLoaded, isSignedIn } = useAuth();
  return isLoaded && isSignedIn ? <Navigate to={to} replace /> : null;
}