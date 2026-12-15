import type { HandleSSOCallback } from "@clerk/react";
import type { ComponentProps } from "react";
import type { NavigateFunction } from "react-router";

type AuthNavigate = ComponentProps<typeof HandleSSOCallback>["navigateToApp"];

type ClerkLikeError =
  | {
      message?: string;
      longMessage?: string;
    }
  | null
  | undefined;

export function formatClerkError(err: ClerkLikeError): string | undefined {
  if (!err) return undefined;
  return err.longMessage ?? err.message;
}

export function createAuthNavigate(navigate: NavigateFunction, destination = "/app"): AuthNavigate {
  return ({ decorateUrl }) => {
    const target = decorateUrl(destination);
    if (target.startsWith("http")) {
      window.location.href = target;
      return;
    }
    navigate(target, { replace: true });
  };
}
