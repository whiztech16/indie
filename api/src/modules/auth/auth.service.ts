import { clerkClient } from "@clerk/express";
import type { User } from "@indie/db";
import { sendWelcomeEmail } from "@indie/services/email";
import { env } from "../../env";
import { AppError } from "../../errors";
import { findArtistByUserId } from "../artists/artists.repository";
import { createUserIfMissing, findUserByClerkId, updateUserEmail } from "./auth.repository";

function sendWelcome(email: string): void {
  console.log("welcome: configured =", Boolean(env.BREVO_API_KEY), Boolean(env.BREVO_SENDER_EMAIL));
  if (!env.BREVO_API_KEY || !env.BREVO_SENDER_EMAIL) return;
  sendWelcomeEmail(
    {
      apiKey: env.BREVO_API_KEY,
      senderEmail: env.BREVO_SENDER_EMAIL,
      senderName: "Indie",
      appUrl: env.APP_URL,
    },
    email,
  )
    .then(() => console.log("welcome: accepted by Brevo"))
    .catch((err) => console.error("welcome failed:", err instanceof Error ? err.message : err));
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

export async function getOrCreateUser(clerkUserId: string): Promise<User> {
  const existing = await findUserByClerkId(clerkUserId);
  if (existing) return existing;

  const clerkUser = await clerkClient.users.getUser(clerkUserId);
  const primary = clerkUser.emailAddresses.find((e) => e.id === clerkUser.primaryEmailAddressId);
  if (!primary) throw new AppError(403, "Account has no email address");
  if (primary.verification?.status !== "verified") throw new AppError(403, "Verify your email first");

  return syncUserFromClerk(clerkUserId, primary.emailAddress);
}

export async function getCurrentUser(user: User) {
  const artist = await findArtistByUserId(user.id);
  return {
    id: user.id,
    email: user.email,
    onboardingStep: artist?.onboardingStep ?? 0,
    onboardingComplete: artist?.onboardingCompletedAt != null,
  };
}