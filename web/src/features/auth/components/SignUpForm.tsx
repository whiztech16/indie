import { useSignUp } from "@clerk/react";
import { useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router";
import { AFTER_SIGNUP_PATH } from "../../../lib/site";
import { AuthButton } from "./AuthButton";
import { AuthField, GoogleAuthButton, OrDivider } from "./AuthFields";
import { AuthHeading } from "./AuthHeading";
import { OtpInput } from "./OtpInput";
import { PasswordField } from "./PasswordField";

export function SignUpForm() {
  const { signUp, fetchStatus } = useSignUp();
  const navigate = useNavigate();
  const [step, setStep] = useState<"details" | "code">("details");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const busy = fetchStatus === "fetching";

  async function handleGoogle() {
    setError("");
    const { error: ssoError } = await signUp.sso({
      strategy: "oauth_google",
      redirectUrl: AFTER_SIGNUP_PATH,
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

    const { error: createError } = await signUp.password({
      emailAddress: email.trim(),
      password,
    });
    if (createError) {
      setError(createError.message);
      return;
    }

    const { error: sendError } = await signUp.verifications.sendEmailCode();
    if (sendError) {
      setError(sendError.message);
      return;
    }
    setStep("code");
  }

  async function onVerify(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (code.length < 6) {
      setError("Enter the 6-digit code.");
      return;
    }

    const { error: verifyError } = await signUp.verifications.verifyEmailCode({ code });
    if (verifyError) {
      setError(verifyError.message);
      return;
    }
    if (signUp.status !== "complete") {
      setError("Your account needs one more detail that this form does not collect yet.");
      return;
    }

    const { error: finalizeError } = await signUp.finalize({
      navigate: ({ session, decorateUrl }) => {
        if (session?.currentTask) {
          setError("More steps are needed to finish signing up.");
          return;
        }
        const url = decorateUrl(AFTER_SIGNUP_PATH);
        if (url.startsWith("http")) window.location.href = url;
        else void navigate(url);
      },
    });
    if (finalizeError) setError(finalizeError.message);
  }

  async function resend() {
    setError("");
    setNotice("");
    const { error: sendError } = await signUp.verifications.sendEmailCode();
    if (sendError) setError(sendError.message);
    else setNotice("A new code is on its way.");
  }

  async function changeEmail() {
    await signUp.reset();
    setCode("");
    setError("");
    setNotice("");
    setStep("details");
  }

  if (step === "code") {
    return (
      <div key="code" className="animate-slide-in motion-reduce:animate-none">
        <AuthHeading
          eyebrow="Verify your email"
          title="Enter your code"
          subtitle={`We emailed a 6-digit code to ${email.trim()}.`}
        />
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
          {notice && <p className="text-sm text-green-700">{notice}</p>}
          <AuthButton type="submit" disabled={busy}>
            {busy ? "Verifying..." : "Verify and continue"}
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
          Wrong email?{" "}
          <button
            type="button"
            onClick={() => {
              void changeEmail();
            }}
            className="font-semibold text-black"
          >
            Change it
          </button>
        </p>
      </div>
    );
  }

  return (
    <div key="details" className="animate-slide-in motion-reduce:animate-none">
      <AuthHeading title="Sign Up" />
      <form
        onSubmit={(event) => {
          void onSubmit(event);
        }}
        className="mt-9 space-y-4"
        noValidate
      >
        <AuthField
          name="email"
          type="email"
          label="Email address"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <PasswordField
          name="password"
          label="Password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
        <AuthButton type="submit" disabled={busy}>
          {busy ? "Creating account..." : "Continue"}
        </AuthButton>
        <div id="clerk-captcha" />
      </form>
      <OrDivider />
      <GoogleAuthButton
        disabled={busy}
        onClick={() => {
          void handleGoogle();
        }}
      />
      <p className="mt-4 text-center text-xs text-gray-500">
        By continuing you agree to our{" "}
        <Link to="/terms" className="underline">
          Terms
        </Link>{" "}
        and{" "}
        <Link to="/privacy" className="underline">
          Privacy Policy
        </Link>
        .
      </p>
      <p className="mt-6 text-center text-sm text-gray-600">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-black">
          Sign In
        </Link>
      </p>
    </div>
  );
}