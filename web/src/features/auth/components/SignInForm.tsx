import { useSignIn } from "@clerk/react";
import { useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router";
import { AFTER_AUTH_PATH } from "../../../lib/site";
import { AuthButton } from "./AuthButton";
import { AuthField, GoogleAuthButton, OrDivider } from "./AuthFields";
import { OtpInput } from "./OtpInput";
import { PasswordField } from "./PasswordField";

// Only these errors keep Clerk's own wording; everything else is shown as a generic login error
const KEEP_CODES = new Set(["too_many_requests", "user_locked", "form_password_pwned", "network_error"]);

function messageFor(error: { code?: string; message: string }) {
  return error.code && KEEP_CODES.has(error.code) ? error.message : "Incorrect email or password.";
}

export function SignInForm() {
  const { signIn, fetchStatus } = useSignIn();
  const navigate = useNavigate();
  const [step, setStep] = useState<"credentials" | "code">("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const busy = fetchStatus === "fetching";

  async function finish() {
    const { error: finalizeError } = await signIn.finalize({
      navigate: ({ session, decorateUrl }) => {
        if (session?.currentTask) {
          setError("More steps are needed to finish signing in.");
          return;
        }
        const url = decorateUrl(AFTER_AUTH_PATH);
        if (url.startsWith("http")) window.location.href = url;
        else void navigate(url);
      },
    });
    if (finalizeError) setError(finalizeError.message);
  }

  async function handleGoogle() {
    setError("");
    const { error: ssoError } = await signIn.sso({
      strategy: "oauth_google",
      redirectUrl: AFTER_AUTH_PATH,
      redirectCallbackUrl: "/sso-callback",
    });
    if (ssoError) setError(ssoError.message);
  }

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }

    const { error: signInError } = await signIn.password({
      emailAddress: email.trim(),
      password,
    });
    if (signInError) {
      setError(messageFor(signInError));
      return;
    }

    if (signIn.status === "complete") {
      await finish();
    } else if (signIn.status === "needs_client_trust") {
      const { error: sendError } = await signIn.mfa.sendEmailCode();
      if (sendError) {
        setError(sendError.message);
        return;
      }
      setStep("code");
    } else {
      setError("This account needs a sign-in step that is not supported yet.");
    }
  }

  async function onVerify(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (code.length < 6) {
      setError("Enter the 6-digit code.");
      return;
    }

    const { error: verifyError } = await signIn.mfa.verifyEmailCode({ code });
    if (verifyError) {
      setError(verifyError.message);
      return;
    }
    if (signIn.status === "complete") await finish();
    else setError("Could not complete sign-in. Please try again.");
  }

  async function resend() {
    setError("");
    const { error: sendError } = await signIn.mfa.sendEmailCode();
    if (sendError) setError(sendError.message);
  }

  async function startOver() {
    await signIn.reset();
    setCode("");
    setError("");
    setStep("credentials");
  }

  if (step === "code") {
    return (
      <div key="code" className="animate-slide-in motion-reduce:animate-none">
        <p className="text-xs font-semibold tracking-widest text-gray-500 uppercase">New device</p>
        <h1 className="mt-2 text-4xl font-normal tracking-tight">Enter your code</h1>
        <p className="mt-3 text-gray-600">We emailed a 6-digit code to {email.trim()}.</p>
        <form
          onSubmit={(event) => {
            void onVerify(event);
          }}
          className="mt-8 space-y-5"
          noValidate
        >
          <OtpInput value={code} onChange={setCode} disabled={busy} />
          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}
          <AuthButton type="submit" disabled={busy}>
            {busy ? "Verifying..." : "Verify code"}
          </AuthButton>
        </form>
        <p className="mt-6 text-center text-sm text-gray-600">
          Did not get a code?{" "}
          <button
            type="button"
            onClick={() => {
              void resend();
            }}
            className="font-semibold text-black"
          >
            Resend
          </button>
        </p>
        <p className="mt-3 text-center text-sm text-gray-600">
          <button
            type="button"
            onClick={() => {
              void startOver();
            }}
            className="font-semibold text-black"
          >
            Use a different account
          </button>
        </p>
      </div>
    );
  }

  return (
    <div key="credentials" className="animate-slide-in motion-reduce:animate-none">
      <h1 className="text-5xl font-normal tracking-tight">Login</h1>
      <p className="mt-2 text-sm text-gray-500">Welcome back to Indie</p>
      <form
        onSubmit={(event) => {
          void onSubmit(event);
        }}
        className="mt-8 space-y-4"
        noValidate
      >
        <AuthField
          name="email"
          type="email"
          label="Email"
          placeholder="you@company.com"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <PasswordField
          name="password"
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <div className="text-right">
          <Link to="/forgot-password" className="text-sm font-medium text-slate-700 hover:text-black">
            Forgot password?
          </Link>
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
        <AuthButton type="submit" disabled={busy}>
          {busy ? "Logging in..." : "Login"}
        </AuthButton>
      </form>
      <OrDivider />
      <GoogleAuthButton
        disabled={busy}
        onClick={() => {
          void handleGoogle();
        }}
      />
      <p className="mt-8 text-center text-sm text-gray-600">
        Don&apos;t have an account?{" "}
        <Link to="/signup" className="font-semibold text-black">
          Sign Up
        </Link>
      </p>
    </div>
  );
}
