import { useSignIn } from "@clerk/react";
import { useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router";
import { AFTER_AUTH_PATH } from "../../../lib/site";
import { AuthButton } from "./AuthButton";
import { AuthField } from "./AuthFields";
import { AuthHeading } from "./AuthHeading";
import { OtpInput } from "./OtpInput";
import { PasswordField } from "./PasswordField";

type Step = "email" | "code" | "password";

const SLIDE = "animate-slide-in motion-reduce:animate-none";

export function ForgotPasswordForm() {
  const { signIn, fetchStatus } = useSignIn();
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const busy = fetchStatus === "fetching";

  async function requestCode(): Promise<string> {
    const { error: createError } = await signIn.create({ identifier: email.trim() });
    if (createError && createError.code !== "form_identifier_not_found") {
      return createError.message;
    }
    if (!createError) {
      const { error: sendError } = await signIn.resetPasswordEmailCode.sendCode();
      if (sendError) return sendError.message;
    }
    return "";
  }

  async function onSendCode(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!email.trim()) {
      setError("Enter your email address.");
      return;
    }
    const message = await requestCode();
    if (message) {
      setError(message);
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

    const { error: verifyError } = await signIn.resetPasswordEmailCode.verifyCode({ code });
    if (verifyError) {
      setError("That code is incorrect or has expired.");
      return;
    }
    if (signIn.status === "needs_new_password") setStep("password");
    else setError("This account needs an extra verification step that is not supported yet.");
  }

  async function onResend() {
    setError("");
    setNotice("If an account exists for that email, a new code is on its way.");
    await requestCode();
  }

  async function onSubmitPassword(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }

    const { error: submitError } = await signIn.resetPasswordEmailCode.submitPassword({
      password,
      signOutOfOtherSessions: true,
    });
    if (submitError) {
      setError(submitError.message);
      return;
    }
    if (signIn.status !== "complete") {
      setError("Could not finish resetting your password. Please try again.");
      return;
    }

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

  const backToLogin = (
    <p className="mt-8 text-center text-sm text-gray-600">
      Remembered it?{" "}
      <Link to="/login" className="font-semibold text-black">
        Back to Log in
      </Link>
    </p>
  );

  const errorLine = error && (
    <p role="alert" className="text-sm text-red-600">
      {error}
    </p>
  );

  if (step === "code") {
    return (
      <div key="code" className={SLIDE}>
        <AuthHeading
          eyebrow="Password reset"
          title="Enter reset code"
          subtitle="Enter the 6-digit code we emailed to reset your password."
        />
        <form
          onSubmit={(event) => {
            void onVerify(event);
          }}
          className="mt-8 space-y-5"
          noValidate
        >
          <AuthField name="email" label="Email" value={email} readOnly />
          <OtpInput value={code} onChange={setCode} disabled={busy} />
          {errorLine}
          {notice && <p className="text-sm text-green-700">{notice}</p>}
          <AuthButton type="submit" disabled={busy}>
            {busy ? "Verifying..." : "Verify code"}
          </AuthButton>
        </form>
        <p className="mt-6 text-center text-sm text-gray-600">
          Did not get a code?{" "}
          <button
            type="button"
            onClick={() => {
              void onResend();
            }}
            className="font-semibold text-black"
          >
            Resend
          </button>
        </p>
        {backToLogin}
      </div>
    );
  }

  if (step === "password") {
    return (
      <div key="password" className={SLIDE}>
        <AuthHeading
          eyebrow="Password reset"
          title="Choose a new password"
          subtitle="Use at least 8 characters."
        />
        <form
          onSubmit={(event) => {
            void onSubmitPassword(event);
          }}
          className="mt-8 space-y-4"
          noValidate
        >
          <PasswordField
            name="new-password"
            label="New password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <PasswordField
            name="confirm-password"
            label="Confirm password"
            autoComplete="new-password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
          />
          {errorLine}
          <AuthButton type="submit" disabled={busy}>
            {busy ? "Updating..." : "Update password"}
          </AuthButton>
        </form>
      </div>
    );
  }

  return (
    <div key="email" className={SLIDE}>
      <AuthHeading
        title="Reset password"
        subtitle="Enter the email you use to sign in. We'll send a 6-digit code to verify your account."
      />
      <form
        onSubmit={(event) => {
          void onSendCode(event);
        }}
        className="mt-8 space-y-4"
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
        {errorLine}
        <AuthButton type="submit" disabled={busy}>
          {busy ? "Sending..." : "Send reset code"}
        </AuthButton>
      </form>
      {backToLogin}
    </div>
  );
}