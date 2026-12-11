import { artists, db, eq, users } from "@indie/db";
import type { Artist, User } from "@indie/db";

export async function findUserByClerkId(clerkUserId: string): Promise<User | undefined> {
  const [user] = await db.select().from(users).where(eq(users.clerkUserId, clerkUserId));
  return user;
}

export async function createUserIfMissing(clerkUserId: string, email: string): Promise<User> {
  await db
    .insert(users)
    .values({ clerkUserId, email })
    .onConflictDoNothing({ target: users.clerkUserId });

  const user = await findUserByClerkId(clerkUserId);
  if (!user) throw new Error("User row missing after insert");
  return user;
}

export async function findArtistByUserId(userId: string): Promise<Artist | undefined> {
  const [artist] = await db.select().from(artists).where(eq(artists.userId, userId));
  return artist;
}