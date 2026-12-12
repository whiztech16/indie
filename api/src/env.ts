import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().min(1),
  CLERK_PUBLISHABLE_KEY: z.string().min(1),
  CLERK_SECRET_KEY: z.string().min(1),
  APP_URL: z.string().url(),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    NODE_ENV: z.enum(["development", "production", "test"]).default("production"),
});

const result = schema.safeParse(process.env);

if (!result.success) {
  const problems = result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
  console.error("Invalid environment variables:\n" + problems.join("\n"));
  process.exit(1);
}

export const env = result.data;