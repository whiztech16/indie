import { HandleSSOCallback } from "@clerk/react";
import { useNavigate } from "react-router";
import { Seo } from "../../../components/Seo";
import { AFTER_AUTH_PATH } from "../../../lib/site";
import { createAuthNavigate } from "../utils";

export function SsoCallbackPage() {
  const navigate = useNavigate();

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-6">
      <Seo title="Signing you in | Indie" noindex />
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-stone-300 border-t-stone-900" />
        <p className="text-sm text-stone-600">Finishing Google sign-in...</p>
      </div>
      <HandleSSOCallback
        navigateToApp={createAuthNavigate(navigate, AFTER_AUTH_PATH)}
        navigateToSignIn={() => {
          void navigate("/login", { replace: true });
        }}
        navigateToSignUp={() => {
          void navigate("/signup", { replace: true });
        }}
      />
    </main>
  );
}
