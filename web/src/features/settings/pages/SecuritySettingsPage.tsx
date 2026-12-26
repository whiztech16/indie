import { useAuth, useUser } from "@clerk/react";
import { LogOut, Mail, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { Seo } from "../../../components/Seo";

export function SecuritySettingsPage() {
  const { user, isLoaded } = useUser();
  const { signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const primaryEmail = user?.primaryEmailAddress?.emailAddress ?? "";
  const verified = user?.primaryEmailAddress?.verification.status === "verified";
  const hasGoogle = Boolean(
    user?.externalAccounts.some((account) => account.provider === "google"),
  );

  function handleSignOut() {
    setSigningOut(true);
    void signOut({ redirectUrl: "/login" });
  }

  if (!isLoaded) {
    return (
      <div className="max-w-4xl space-y-6" aria-busy="true" aria-label="Loading security settings">
        <div className="h-8 w-40 animate-pulse rounded-lg bg-panel" />
        <div className="h-24 animate-pulse rounded-2xl bg-panel" />
        <div className="h-24 animate-pulse rounded-2xl bg-panel" />
      </div>
    );
  }

  return (
    <>
      <Seo title="Security | Settings | Indie" noindex />
      <div className="max-w-4xl">
        <div className="border-b border-hairline pb-6">
          <h1 className="text-2xl font-bold leading-8 tracking-[-0.5px] text-body md:text-[28px] md:leading-9">
            Security
          </h1>
          <p className="mt-1 text-sm text-subtle md:text-base">
            Review your sign-in method and keep your account safe.
          </p>
        </div>

        <ul className="divide-y divide-hairline border-b border-hairline">
          <li className="flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-panel text-body">
                <Mail size={20} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-body md:text-[15px]">Email address</p>
                <p className="mt-0.5 text-sm text-subtle">{primaryEmail || "Not available"}</p>
              </div>
            </div>
            {verified && (
              <span className="inline-flex w-fit items-center rounded-full bg-lemon-soft px-3 py-1 text-xs font-medium text-lemon-dark">
                Verified
              </span>
            )}
          </li>

          <li className="flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-panel text-body">
                <ShieldCheck size={20} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-body md:text-[15px]">Sign-in method</p>
                <p className="mt-0.5 text-sm text-subtle">
                  {hasGoogle
                    ? "Google sign-in is connected to this account."
                    : "Email and password sign-in is enabled."}
                </p>
              </div>
            </div>
            {!hasGoogle && (
              <Link
                to="/forgot-password"
                className="w-fit rounded-full border border-outline px-4 py-2 text-xs font-semibold text-body transition-colors hover:bg-panel"
              >
                Reset password
              </Link>
            )}
          </li>

          <li className="flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-panel text-body">
                <LogOut size={20} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-body md:text-[15px]">Current session</p>
                <p className="mt-0.5 text-sm text-subtle">
                  Sign out of Indie on this device.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={signingOut}
              onClick={handleSignOut}
              className="w-fit cursor-pointer rounded-full border border-outline px-4 py-2 text-xs font-semibold text-body transition-colors hover:bg-panel disabled:opacity-50"
            >
              {signingOut ? "Signing out..." : "Sign out"}
            </button>
          </li>
        </ul>
      </div>
    </>
  );
}
