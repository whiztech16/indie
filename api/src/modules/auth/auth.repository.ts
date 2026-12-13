import { db, eq, users } from "@indie/db";
import type { User } from "@indie/db";

export async function findUserByClerkId(clerkUserId: string): Promise<User | undefined> {
  const [user] = await db.select().from(users).where(eq(users.clerkUserId, clerkUserId));
  return user;
}

export async function createUserIfMissing(
  clerkUserId: string,
  email: string,
): Promise<{ user: User; created: boolean }> {
  const [inserted] = await db
    .insert(users)
    .values({ clerkUserId, email })
    .onConflictDoNothing({ target: users.clerkUserId })
    .returning();
  if (inserted) return { user: inserted, created: true };

  const user = await findUserByClerkId(clerkUserId);
  if (!user) throw new Error("User row missing after insert");
  return { user, created: false };
}

export async function updateUserEmail(clerkUserId: string, email: string): Promise<User> {
  const [user] = await db
    .update(users)
    .set({ email })
    .where(eq(users.clerkUserId, clerkUserId))
    .returning();
  if (!user) throw new Error("User not found");
  return user;
}

export async function deleteUserByClerkId(clerkUserId: string): Promise<void> {
  await db.delete(users).where(eq(users.clerkUserId, clerkUserId));
}