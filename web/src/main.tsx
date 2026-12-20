import { ClerkProvider } from "@clerk/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";
import { queryClient } from "./lib/query-client";
import { router } from "./router";
import "./styles/index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ClerkProvider
      signInUrl="/login"
      signUpUrl="/signup"
      signInFallbackRedirectUrl="/app"
      signUpFallbackRedirectUrl="/onboarding"
      appearance={{
        cssLayerName: "clerk",
        variables: {
          colorPrimary: "#1c1917",
          colorForeground: "#1c1917",
          colorBackground: "#ffffff",
          borderRadius: "0.75rem",
        },
        options: {
          elevation: "flush",
          socialButtonsPlacement: "bottom",
          termsPageUrl: "/terms",
          privacyPageUrl: "/privacy",
          unsafe_disableDevelopmentModeWarnings: true,
        },
        elements: {
          rootBox: "w-full",
          cardBox: "w-full max-w-none rounded-none shadow-none",
          card: "w-full bg-transparent p-0 shadow-none",
          header: "hidden",
          formFieldLabel: "sr-only",
          formFieldInput: "rounded-full border border-gray-200 px-5 py-3 shadow-none",
          formButtonPrimary: "rounded-full bg-stone-900 py-3 text-base normal-case hover:bg-black",
          socialButtonsBlockButton: "rounded-full border border-gray-200 py-3 shadow-none",
          footer: "bg-transparent [&>div:has(a[href*='clerk'])]:hidden",
          footerAction: "bg-transparent",
          footerActionLink: "font-semibold text-black",
          footerPages: "bg-transparent",
        },
      }}
    >
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </ClerkProvider>
  </StrictMode>,
);
