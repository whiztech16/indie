import { z } from "zod";

const emptyToUndefined = (value: unknown) => (value === "" ? undefined : value);

const schema = z.object({
  DATABASE_URL: z.string().min(1),
  CLERK_PUBLISHABLE_KEY: z.string().min(1),
  CLERK_SECRET_KEY: z.string().min(1),
    CLERK_WEBHOOK_SIGNING_SECRET: z.preprocess(emptyToUndefined, z.string().startsWith("whsec_").optional()),
  APP_URL: z.url(),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  NODE_ENV: z.enum(["development", "production", "test"]).default("production"),
  BREVO_API_KEY: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
  BREVO_SENDER_EMAIL: z.preprocess(emptyToUndefined, z.email().optional()),
      STORAGE_DRIVER: z.enum(["local", "s3"]).default("local"),
    LOCAL_STORAGE_DIR: z.string().min(1).default("./uploads"),
    FILE_SIGNING_SECRET: z.string().min(32, "Use at least 32 characters"),
});

const result = schema.safeParse(process.env);

if (!result.success) {
  const problems = result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
  console.error("Invalid environment variables:\n" + problems.join("\n"));
  process.exit(1);
}

export const env = result.data;