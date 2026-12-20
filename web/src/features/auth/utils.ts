import type { HandleSSOCallback } from "@clerk/react";
import type { ComponentProps } from "react";
import type { NavigateFunction } from "react-router";

type AuthNavigate = ComponentProps<typeof HandleSSOCallback>["navigateToApp"];

type AuthError =
  | {
      code?: string;
      message?: string;
      longMessage?: string;
      errors?: readonly { code?: string }[];
    }
  | null
  | undefined;

export const AUTH_MESSAGES = {
  credentials: "Incorrect email or password.",
  emailTaken: "An account with this email already exists.",
  required: "Please complete this field.",
  invalidEmail: "Please enter a valid email address.",
  generic: "Something went wrong. Please try again.",
  signIn: "Unable to sign in. Please try again.",
  code: "That code is incorrect or has expired.",
} as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isEmail(value: string) {
  return EMAIL_PATTERN.test(value);
}

function codeOf(error: AuthError) {
  return error?.code ?? error?.errors?.[0]?.code ?? "";
}

function textOf(error: AuthError) {
  return `${error?.longMessage ?? ""} ${error?.message ?? ""}`;
}

function isNetwork(error: AuthError) {
  return codeOf(error) === "network_error" || /network|failed to fetch|offline/i.test(textOf(error));
}

function isCredentials(error: AuthError) {
  return (
    ["form_password_incorrect", "form_identifier_not_found"].includes(codeOf(error)) ||
    /password is incorrect|incorrect password|find your account/i.test(textOf(error))
  );
}

function isTaken(error: AuthError) {
  return (
    codeOf(error) === "form_identifier_exists" ||
    /already (exists|taken|in use)|is taken/i.test(textOf(error))
  );
}

const isRequired = (error: AuthError) => codeOf(error) === "form_param_nil";
const isBadFormat = (error: AuthError) => codeOf(error) === "form_param_format_invalid";

// Password-rule and rate-limit messages from Clerk are already user-friendly
function keptMessage(error: AuthError): string | undefined {
  const code = codeOf(error);
  const keep = code.startsWith("form_password_") || code === "too_many_requests";
  return keep ? (error?.longMessage ?? error?.message) : undefined;
}

export function signInErrorMessage(error: AuthError): string {
  if (isCredentials(error)) return AUTH_MESSAGES.credentials;
  if (isRequired(error)) return AUTH_MESSAGES.required;
  if (isBadFormat(error)) return AUTH_MESSAGES.invalidEmail;
  if (isNetwork(error)) return AUTH_MESSAGES.generic;
  return keptMessage(error) ?? AUTH_MESSAGES.signIn;
}

export function signUpErrorMessage(error: AuthError): string {
  if (isTaken(error)) return AUTH_MESSAGES.emailTaken;
  if (isRequired(error)) return AUTH_MESSAGES.required;
  if (isBadFormat(error)) return AUTH_MESSAGES.invalidEmail;
  if (isNetwork(error)) return AUTH_MESSAGES.generic;
  return keptMessage(error) ?? AUTH_MESSAGES.generic;
}

export function genericErrorMessage(error: AuthError): string {
  if (isNetwork(error)) return AUTH_MESSAGES.generic;
  return keptMessage(error) ?? AUTH_MESSAGES.generic;
}

export function codeErrorMessage(error: AuthError): string {
  if (isNetwork(error)) return AUTH_MESSAGES.generic;
  return keptMessage(error) ?? AUTH_MESSAGES.code;
}

export function formatClerkError(err: AuthError): string | undefined {
  if (!err) return undefined;
  return err.longMessage ?? err.message;
}

export function createAuthNavigate(
  navigate: NavigateFunction,
  destination = "/onboarding",
): AuthNavigate {
  return ({ decorateUrl }) => {
    const target = decorateUrl(destination);
    if (target.startsWith("http")) {
      window.location.href = target;
      return;
    }
    void navigate(target, { replace: true });
  };
}
