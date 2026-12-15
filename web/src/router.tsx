import { createBrowserRouter } from "react-router";
import { ProtectedRoute } from "./components/layout/ProtectedRoute";
import { LoginPage } from "./features/auth/pages/LoginPage";
import { SignUpPage } from "./features/auth/pages/SignUpPage";
import { SsoCallbackPage } from "./features/auth/pages/SsoCallbackPage";
import { DashboardPage } from "./features/dashboard/pages/DashboardPage";
import { LandingPage } from "./features/landing/pages/LandingPage";

export const router = createBrowserRouter([
  { path: "/", element: <LandingPage /> },
  { path: "/login/*", element: <LoginPage /> },
  { path: "/signup/*", element: <SignUpPage /> },
  { path: "/sso-callback", element: <SsoCallbackPage /> },
  { element: <ProtectedRoute />, children: [{ path: "/app", element: <DashboardPage /> }] },
]);