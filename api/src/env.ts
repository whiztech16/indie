import { z } from "zod";

const emptyToUndefined = (value: unknown) => (value === "" ? undefined : value);

const schema = z.object({
  DATABASE_URL: z.string().min(1),
  CLERK_PUBLISHABLE_KEY: z.string().min(1),
  CLERK_SECRET_KEY: z.string().min(1),
    CLERK_WEBHOOK_SIGNING_SECRET: z.preprocess(emptyToUndefined, z.string().startsWith("whsec_").optional()),
  APP_URL: z.url(),
  PERFORMANCE_LOGGING: z.enum(["true", "false"]).default("false").transform(v => v === "true"),
  SLOW_REQUEST_MS: z.coerce.number().positive().default(300),
  SLOW_QUERY_MS: z.coerce.number().positive().default(100),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  NODE_ENV: z.enum(["development", "production", "test"]).default("production"),
  BREVO_API_KEY: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
  BREVO_SENDER_EMAIL: z.preprocess(emptyToUndefined, z.email().optional()),
  LOCAL_STORAGE_DIR: z.string().min(1).default("./uploads"),
  FILE_SIGNING_SECRET: z.string().min(32, "Use at least 32 characters"),
}).and(z.discriminatedUnion("STORAGE_DRIVER", [
  z.object({ STORAGE_DRIVER: z.literal("local").optional() }),
  z.object({
    STORAGE_DRIVER: z.literal("r2"),
    R2_ACCOUNT_ID: z.string().trim().regex(/^[a-f0-9]{32}$/i),
    R2_BUCKET: z.string().trim().regex(/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/),
    R2_ACCESS_KEY_ID: z.string().trim().min(1),
    R2_SECRET_ACCESS_KEY: z.string().trim().min(1),
    R2_REGION: z.literal("auto").default("auto"),
  }),
]));

const result = schema.safeParse(process.env);

if (!result.success) {
  const problems = result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
  console.error("Invalid environment variables:\n" + problems.join("\n"));
  process.exit(1);
}

export const env = result.data;