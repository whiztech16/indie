import { createBrowserRouter } from "react-router";
import { AppShell } from "./components/layout/AppShell";
import { OnboardedRoute } from "./components/layout/OnboardedRoute";
import { ProtectedRoute } from "./components/layout/ProtectedRoute";
import { AuthShell } from "./features/auth/components/AuthShell";
import { ForgotPasswordPage } from "./features/auth/pages/ForgotPasswordPage";
import { LoginPage } from "./features/auth/pages/LoginPage";
import { SignUpPage } from "./features/auth/pages/SignUpPage";
import { SsoCallbackPage } from "./features/auth/pages/SsoCallbackPage";
import { NotFoundPage } from "./features/errors/pages/NotFoundPage";
import { LandingPage } from "./features/landing/pages/LandingPage";
import { PrivacyPage } from "./features/legal/pages/PrivacyPage";
import { TermsPage } from "./features/legal/pages/TermsPage";
import { OnboardingPage } from "./features/onboarding/pages/OnboardingPage";
import { DashboardPage } from "./features/dashboard/pages/DashboardPage";
import { SettingsPage } from "./features/settings/pages/SettingsPage";
import { AccountSettingsPage } from "./features/settings/pages/AccountSettingsPage";
import { SecuritySettingsPage } from "./features/settings/pages/SecuritySettingsPage";
import { ProfilePage } from "./features/profile/pages/ProfilePage";
import { EditReleasePage } from "./features/releases/pages/EditReleasePage";
import { NewReleasePage } from "./features/releases/pages/NewReleasePage";
import { ReleasesPage } from "./features/releases/pages/ReleasesPage";

export const router = createBrowserRouter([
  { path: "/", element: <LandingPage /> },
  { path: "/sso-callback", element: <SsoCallbackPage /> },
  { path: "/privacy", element: <PrivacyPage /> },
  { path: "/terms", element: <TermsPage /> },
  {
    element: <AuthShell />,
    children: [
      { path: "/login", element: <LoginPage /> },
      { path: "/signup", element: <SignUpPage /> },
      { path: "/forgot-password", element: <ForgotPasswordPage /> },
      {
        element: <ProtectedRoute />,
        children: [{ path: "/onboarding", element: <OnboardingPage /> }],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <OnboardedRoute />,
        children: [
          {
            element: <AppShell />,
            children: [
              { path: "/app", element: <DashboardPage /> },
              { path: "/app/releases", element: <ReleasesPage /> },
              { path: "/app/releases/new", element: <NewReleasePage /> },
              { path: "/app/releases/:id", element: <EditReleasePage /> },
              { path: "/app/profile", element: <ProfilePage /> },
              { path: "/app/settings", element: <SettingsPage /> },
              { path: "/app/settings/account", element: <AccountSettingsPage /> },
              { path: "/app/settings/security", element: <SecuritySettingsPage /> },
            ],
          },
        ],
      },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
]);