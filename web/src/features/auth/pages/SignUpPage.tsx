import { useAuth, useSignUp } from "@clerk/react";
import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router";
import {
  AuthAlert,
  AuthField,
  GoogleAuthButton,
  OrDivider,
  PasswordField,
} from "../components/AuthFields";
import { AuthLayout } from "../components/AuthLayout";
import { createAuthNavigate, formatClerkError } from "../utils";

export function SignUpPage() {
  const navigate = useNavigate();
  const { isLoaded, isSignedIn } = useAuth();
  const { signUp, errors, fetchStatus } = useSignUp();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [verifyingEmail, setVerifyingEmail] = useState(false);
  const [localError, setLocalError] = useState<string>();

  if (isLoaded && isSignedIn) return <Navigate to="/app" replace />;

  const busy = !isLoaded || fetchStatus === "fetching";
  const authNavigate = createAuthNavigate(navigate, "/app");
  const showVerification = verifyingEmail || signUp.unverifiedFields.includes("email_address");
  const alertMessage =
    localError ?? formatClerkError(errors.fields.captcha) ?? formatClerkError(errors.global?.[0]);

  async function finalizeIfComplete() {
    if (signUp.status !== "complete") return false;
    const { error } = await signUp.finalize({ navigate: authNavigate });
    if (error) {
      setLocalError(formatClerkError(error));
      return false;
    }
    return true;
  }

  async function handleGoogle() {
    setLocalError(undefined);
    const { error } = await signUp.sso({
      strategy: "oauth_google",
      redirectUrl: "/app",
      redirectCallbackUrl: "/sso-callback",
    });
    if (error) setLocalError(formatClerkError(error));
  }

  async function handleSignUp(e: FormEvent) {
    e.preventDefault();
    setLocalError(undefined);

    const { error } = await signUp.password({
      emailAddress: email.trim(),
      password,
    });
    if (error) return;

    if (await finalizeIfComplete()) return;

    if (signUp.unverifiedFields.includes("email_address")) {
      const { error: sendErr } = await signUp.verifications.sendEmailCode();
      if (sendErr) {
        setLocalError(formatClerkError(sendErr));
        return;
      }
      setCode("");
      setVerifyingEmail(true);
    }
  }

  async function handleVerifyEmail(e: FormEvent) {
    e.preventDefault();
    setLocalError(undefined);

    const { error } = await signUp.verifications.verifyEmailCode({ code: code.trim() });
    if (error) return;

    await finalizeIfComplete();
  }

  async function handleReset() {
    setLocalError(undefined);
    setCode("");
    setVerifyingEmail(false);
    await signUp.reset();
  }

  return (
    <AuthLayout
      seoTitle="Create your account | Indie"
      heading={showVerification ? "Check your email" : "Create your Indie account"}
      subheading={
        showVerification
          ? `We sent a 6-digit verification code to ${signUp.emailAddress ?? email}.`
          : "Start promoting your music with your AI release agent."
      }
      footerPrompt="Already have an account?"
      footerLinkLabel="Sign in"
      footerLinkTo="/login"
    >
      {!showVerification ? (
        <>
          <GoogleAuthButton label="Continue with Google" disabled={busy} onClick={handleGoogle} />
          <OrDivider />
          <form onSubmit={handleSignUp} className="space-y-4">
            <AuthAlert message={alertMessage} />
            <AuthField
              id="signup-email"
              label="Email"
              type="email"
              autoComplete="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={formatClerkError(errors.fields.emailAddress)}
            />
            <PasswordField
              id="signup-password"
              label="Password"
              autoComplete="new-password"
              required
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={formatClerkError(errors.fields.password)}
            />
            <div id="clerk-captcha" />
            <button
              type="submit"
              disabled={busy}
              className="w-full cursor-pointer rounded-lg bg-stone-950 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? "Creating account..." : "Create account"}
            </button>
          </form>
        </>
      ) : (
        <form onSubmit={handleVerifyEmail} className="space-y-4">
          <AuthAlert message={alertMessage} />
          <AuthField
            id="signup-code"
            label="Verification code"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            placeholder="123456"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            error={formatClerkError(errors.fields.code)}
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full cursor-pointer rounded-lg bg-stone-950 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Verifying..." : "Verify & continue"}
          </button>
          <div className="flex items-center justify-between text-xs text-stone-600">
            <button
              type="button"
              disabled={busy}
              onClick={() => signUp.verifications.sendEmailCode()}
              className="cursor-pointer font-medium hover:text-stone-950"
            >
              Resend code
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="cursor-pointer font-medium hover:text-stone-950"
            >
              Use a different email
            </button>
          </div>
        </form>
      )}
    </AuthLayout>
  );
}
