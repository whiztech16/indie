import { useAuth } from "@clerk/react";
import { Navigate, Outlet } from "react-router";

export function ProtectedRoute() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) return <p className="p-8">Loading...</p>;
  if (!isSignedIn) return <Navigate to="/login" replace />;
  return <Outlet />;
}