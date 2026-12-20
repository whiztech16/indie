import { Navigate, createBrowserRouter } from "react-router";
import { ProtectedRoute } from "./components/layout/ProtectedRoute";
import { AuthShell } from "./features/auth/components/AuthShell";
import { ForgotPasswordPage } from "./features/auth/pages/ForgotPasswordPage";
import { LoginPage } from "./features/auth/pages/LoginPage";
import { SignUpPage } from "./features/auth/pages/SignUpPage";
import { LandingPage } from "./features/landing/pages/LandingPage";
import { OnboardingPage } from "./features/onboarding/pages/OnboardingPage";

export const router = createBrowserRouter([
  { path: "/", element: <LandingPage /> },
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
  { path: "*", element: <Navigate to="/" replace /> },
]);