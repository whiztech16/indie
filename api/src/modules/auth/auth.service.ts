import { clerkClient } from "@clerk/express";
import type { User } from "@indie/db";
import { AppError } from "../../errors";
import { findArtistByUserId } from "../artists/artists.repository";
import { createUserIfMissing, findUserByClerkId } from "./auth.repository";

export async function getOrCreateUser(clerkUserId: string): Promise<User> {
  const existing = await findUserByClerkId(clerkUserId);
  if (existing) return existing;

  const clerkUser = await clerkClient.users.getUser(clerkUserId);
  const primary = clerkUser.emailAddresses.find((e) => e.id === clerkUser.primaryEmailAddressId);
  if (!primary) throw new AppError(403, "Account has no email address");

  return createUserIfMissing(clerkUserId, primary.emailAddress);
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