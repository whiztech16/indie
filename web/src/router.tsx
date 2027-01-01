import { createBrowserRouter, useLocation } from "react-router";
import { AppShellSkeleton } from "./components/layout/AppShellSkeleton";
import { LandingPage } from "./features/landing/pages/LandingPage";

function AccountFallback() {
  return useLocation().pathname.startsWith("/app") ? <AppShellSkeleton /> : null;
}

// Keep route matching synchronous so the router can load matched layouts and pages in parallel.
const protectedRoute = { Component: async () => (await import("./components/layout/ProtectedRoute")).ProtectedRoute };

export const router = createBrowserRouter([
  { path: "/", element: <LandingPage /> },
  {
    HydrateFallback: () => null,
    children: [
      { path: "/privacy", lazy: { Component: async () => (await import("./features/legal/pages/PrivacyPage")).PrivacyPage } },
      { path: "/terms", lazy: { Component: async () => (await import("./features/legal/pages/TermsPage")).TermsPage } },
      { path: "*", lazy: { Component: async () => (await import("./features/errors/pages/NotFoundPage")).NotFoundPage } },
    ],
  },
  {
    lazy: { Component: async () => (await import("./AccountProviders")).AccountProviders },
    HydrateFallback: AccountFallback,
    children: [
      { path: "/sso-callback", lazy: { Component: async () => (await import("./features/auth/pages/SsoCallbackPage")).SsoCallbackPage } },
      {
        lazy: { Component: async () => (await import("./features/auth/components/AuthShell")).AuthShell },
        children: [
          { path: "/login", lazy: { Component: async () => (await import("./features/auth/pages/LoginPage")).LoginPage } },
          { path: "/signup", lazy: { Component: async () => (await import("./features/auth/pages/SignUpPage")).SignUpPage } },
          { path: "/forgot-password", lazy: { Component: async () => (await import("./features/auth/pages/ForgotPasswordPage")).ForgotPasswordPage } },
          {
            lazy: protectedRoute,
            children: [
              { path: "/onboarding", lazy: { Component: async () => (await import("./features/onboarding/pages/OnboardingPage")).OnboardingPage } },
            ],
          },
        ],
      },
      {
        lazy: protectedRoute,
        children: [
          {
            lazy: { Component: async () => (await import("./components/layout/OnboardedRoute")).OnboardedRoute },
            children: [
              {
                lazy: { Component: async () => (await import("./components/layout/AppShell")).AppShell },
                children: [
                  { path: "/app", lazy: { Component: async () => (await import("./features/dashboard/pages/DashboardPage")).DashboardPage } },
                  { path: "/app/releases", lazy: { Component: async () => (await import("./features/releases/pages/ReleasesPage")).ReleasesPage } },
                  { path: "/app/releases/new", lazy: { Component: async () => (await import("./features/releases/pages/NewReleasePage")).NewReleasePage } },
                  { path: "/app/releases/:id", lazy: { Component: async () => (await import("./features/releases/pages/EditReleasePage")).EditReleasePage } },
                  { path: "/app/outreach", lazy: { Component: async () => (await import("./features/outreach/pages/OutreachPage")).OutreachPage } },
                  { path: "/app/profile", lazy: { Component: async () => (await import("./features/profile/pages/ProfilePage")).ProfilePage } },
                  { path: "/app/settings", lazy: { Component: async () => (await import("./features/settings/pages/SettingsPage")).SettingsPage } },
                  { path: "/app/settings/account", lazy: { Component: async () => (await import("./features/settings/pages/AccountSettingsPage")).AccountSettingsPage } },
                  { path: "/app/settings/security", lazy: { Component: async () => (await import("./features/settings/pages/SecuritySettingsPage")).SecuritySettingsPage } },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
]);
