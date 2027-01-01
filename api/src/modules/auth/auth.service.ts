import { clerkClient } from "@clerk/express";
import type { Artist, User } from "@indie/db";
import { sendWelcomeEmail } from "@indie/services/email";
import { env } from "../../env";
import { AppError } from "../../errors";
import { findArtistByUserId } from "../artists/artists.repository";
import { createUserIfMissing, findAccountByClerkId, updateUserEmail } from "./auth.repository";

function sendWelcome(email: string): void {
  if (!env.BREVO_API_KEY || !env.BREVO_SENDER_EMAIL) return;
  sendWelcomeEmail(
    {
      apiKey: env.BREVO_API_KEY,
      senderEmail: env.BREVO_SENDER_EMAIL,
      senderName: "Indie",
      appUrl: env.APP_URL,
    },
    email,
  ).catch((err) => console.error("welcome failed:", err instanceof Error ? err.message : err));
}

export async function syncUserFromClerk(clerkUserId: string, email: string): Promise<User> {
  const { user, created } = await createUserIfMissing(clerkUserId, email);
  if (created) {
    sendWelcome(user.email);
    return user;
  }
  if (user.email !== email) return updateUserEmail(clerkUserId, email);
  return user;
}

export async function resolveAccount(clerkUserId: string) {
  const existing = await findAccountByClerkId(clerkUserId);
  if (existing) return existing;

  const clerkUser = await clerkClient.users.getUser(clerkUserId);
  const primary = clerkUser.emailAddresses.find((e) => e.id === clerkUser.primaryEmailAddressId);
  if (!primary) throw new AppError(403, "Account has no email address");
  if (primary.verification?.status !== "verified") throw new AppError(403, "Verify your email first");

  const user = await syncUserFromClerk(clerkUserId, primary.emailAddress);
  return { user, artist: await findArtistByUserId(user.id) };
}

export function getCurrentUser(user: User, artist?: Artist) {
  return {
    id: user.id,
    email: user.email,
    onboardingStep: artist?.onboardingStep ?? 0,
    onboardingComplete: artist?.onboardingCompletedAt != null,
  };
}