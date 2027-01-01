import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not set");

export const pool = new Pool({
  connectionString,
  max: 10,
  // Reuse TLS connections across short pauses between artist actions.
  idleTimeoutMillis: 60_000,
  allowExitOnIdle: true,
});
export const db = drizzle(pool);