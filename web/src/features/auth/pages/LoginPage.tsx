import { useAuth, useSignIn } from "@clerk/react";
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

type Mode = "credentials" | "second_factor" | "forgot_email" | "forgot_code" | "forgot_password";

export function LoginPage() {
  const navigate = useNavigate();
  const { isLoaded, isSignedIn } = useAuth();
  const { signIn, errors, fetchStatus } = useSignIn();

  const [mode, setMode] = useState<Mode>("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [localError, setLocalError] = useState<string>();

  if (isLoaded && isSignedIn) return <Navigate to="/app" replace />;

  const busy = !isLoaded || fetchStatus === "fetching";
  const authNavigate = createAuthNavigate(navigate, "/app");
  const alertMessage = localError ?? formatClerkError(errors.global?.[0]);

  async function finalizeIfComplete() {
    if (signIn.status !== "complete") return false;
    const { error } = await signIn.finalize({ navigate: authNavigate });
    if (error) {
      setLocalError(formatClerkError(error));
      return false;
    }
    return true;
  }

  async function handleGoogle() {
    setLocalError(undefined);
    const { error } = await signIn.sso({
      strategy: "oauth_google",
      redirectUrl: "/app",
      redirectCallbackUrl: "/sso-callback",
    });
    if (error) setLocalError(formatClerkError(error));
  }

  async function handlePasswordSignIn(e: FormEvent) {
    e.preventDefault();
    setLocalError(undefined);

    const { error } = await signIn.password({
      emailAddress: email.trim(),
      password,
    });
    if (error) return;

    if (await finalizeIfComplete()) return;

    if (signIn.status === "needs_second_factor" || signIn.status === "needs_client_trust") {
      const hasEmailCode = signIn.supportedSecondFactors.some((f) => f.strategy === "email_code");
      if (hasEmailCode) {
        const { error: sendErr } = await signIn.mfa.sendEmailCode();
        if (sendErr) {
          setLocalError(formatClerkError(sendErr));
          return;
        }
      }
      setCode("");
      setMode("second_factor");
      return;
    }

    setLocalError("Additional verification is required to complete sign-in.");
  }

  async function handleSecondFactor(e: FormEvent) {
    e.preventDefault();
    setLocalError(undefined);

    const hasEmailCode = signIn.supportedSecondFactors.some((f) => f.strategy === "email_code");
    const { error } = hasEmailCode
      ? await signIn.mfa.verifyEmailCode({ code: code.trim() })
      : await signIn.mfa.verifyTOTP({ code: code.trim() });

    if (error) return;
    await finalizeIfComplete();
  }

  async function handleSendResetCode(e: FormEvent) {
    e.preventDefault();
    setLocalError(undefined);

    const { error: createErr } = await signIn.create({ identifier: email.trim() });
    if (createErr) return;

    const { error: sendErr } = await signIn.resetPasswordEmailCode.sendCode();
    if (sendErr) {
      setLocalError(formatClerkError(sendErr));
      return;
    }
    setCode("");
    setMode("forgot_code");
  }

  async function handleVerifyResetCode(e: FormEvent) {
    e.preventDefault();
    setLocalError(undefined);

    const { error } = await signIn.resetPasswordEmailCode.verifyCode({ code: code.trim() });
    if (error) return;

    if (signIn.status === "needs_new_password") {
      setNewPassword("");
      setMode("forgot_password");
    }
  }

  async function handleSubmitNewPassword(e: FormEvent) {
    e.preventDefault();
    setLocalError(undefined);

    const { error } = await signIn.resetPasswordEmailCode.submitPassword({
      password: newPassword,
    });
    if (error) return;
    await finalizeIfComplete();
  }

  async function resetToCredentials() {
    setLocalError(undefined);
    setCode("");
    setNewPassword("");
    await signIn.reset();
    setMode("credentials");
  }

  const usesEmailSecondFactor = signIn.supportedSecondFactors.some(
    (f) => f.strategy === "email_code",
  );

  return (
    <AuthLayout
      seoTitle="Sign in | Indie"
      heading={mode === "credentials" ? "Sign in to Indie" : "Verify your account"}
      subheading={
        mode === "credentials"
          ? "Welcome back. Pick up where your campaigns left off."
          : mode === "second_factor"
            ? usesEmailSecondFactor
              ? `Enter the verification code sent to ${email}.`
              : "Enter the 6-digit code from your authenticator app."
            : mode === "forgot_email"
              ? "Enter your email and we'll send a password reset code."
              : mode === "forgot_code"
                ? `Enter the reset code sent to ${email}.`
                : "Choose a new password for your account."
      }
      footerPrompt="New to Indie?"
      footerLinkLabel="Create an account"
      footerLinkTo="/signup"
    >
      {mode === "credentials" && (
        <>
          <GoogleAuthButton label="Continue with Google" disabled={busy} onClick={handleGoogle} />
          <OrDivider />
          <form onSubmit={handlePasswordSignIn} className="space-y-4">
            <AuthAlert message={alertMessage} />
            <AuthField
              id="login-email"
              label="Email"
              type="email"
              autoComplete="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={formatClerkError(errors.fields.identifier)}
            />
            <PasswordField
              id="login-password"
              label="Password"
              autoComplete="current-password"
              required
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={formatClerkError(errors.fields.password)}
              rightLabelAction={
                <button
                  type="button"
                  onClick={() => {
                    setLocalError(undefined);
                    setMode("forgot_email");
                  }}
                  className="cursor-pointer text-xs font-medium text-stone-600 hover:text-stone-950"
                >
                  Forgot password?
                </button>
              }
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full cursor-pointer rounded-lg bg-stone-950 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </>
      )}

      {mode === "second_factor" && (
        <form onSubmit={handleSecondFactor} className="space-y-4">
          <AuthAlert message={alertMessage} />
          <AuthField
            id="login-mfa-code"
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
            {busy ? "Verifying..." : "Verify & sign in"}
          </button>
          <div className="flex items-center justify-between text-xs text-stone-600">
            {usesEmailSecondFactor ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => signIn.mfa.sendEmailCode()}
                className="cursor-pointer font-medium hover:text-stone-950"
              >
                Resend code
              </button>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={resetToCredentials}
              className="cursor-pointer font-medium hover:text-stone-950"
            >
              Back to sign in
            </button>
          </div>
        </form>
      )}

      {mode === "forgot_email" && (
        <form onSubmit={handleSendResetCode} className="space-y-4">
          <AuthAlert message={alertMessage} />
          <AuthField
            id="reset-email"
            label="Email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={formatClerkError(errors.fields.identifier)}
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full cursor-pointer rounded-lg bg-stone-950 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Sending code..." : "Send reset code"}
          </button>
          <button
            type="button"
            onClick={resetToCredentials}
            className="w-full cursor-pointer text-center text-xs font-medium text-stone-600 hover:text-stone-950"
          >
            Back to sign in
          </button>
        </form>
      )}

      {mode === "forgot_code" && (
        <form onSubmit={handleVerifyResetCode} className="space-y-4">
          <AuthAlert message={alertMessage} />
          <AuthField
            id="reset-code"
            label="Reset code"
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
            {busy ? "Verifying..." : "Continue"}
          </button>
          <button
            type="button"
            onClick={resetToCredentials}
            className="w-full cursor-pointer text-center text-xs font-medium text-stone-600 hover:text-stone-950"
          >
            Back to sign in
          </button>
        </form>
      )}

      {mode === "forgot_password" && (
        <form onSubmit={handleSubmitNewPassword} className="space-y-4">
          <AuthAlert message={alertMessage} />
          <PasswordField
            id="reset-new-password"
            label="New password"
            autoComplete="new-password"
            required
            placeholder="At least 8 characters"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            error={formatClerkError(errors.fields.password)}
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full cursor-pointer rounded-lg bg-stone-950 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Saving..." : "Reset password & sign in"}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
