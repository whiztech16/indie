import { getAuth } from "@clerk/express";
import type { Request } from "express";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";

function clientKey(req: Request): string {
  const { userId } = getAuth(req);
  if (userId) return `user:${userId}`;
  return `ip:${req.ip ? ipKeyGenerator(req.ip) : "unknown"}`;
}

function createRateLimiter(windowMs: number, limit: number) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    keyGenerator: clientKey,
    message: { error: "Too many requests" },
  });
}

// General API limit per user (or IP when signed out)
export const apiRateLimit = createRateLimiter(60_000, 120);

// Tighter limit for onboarding/profile writes
export const writeRateLimit = createRateLimiter(15 * 60_000, 30);
export const releaseRateLimit = createRateLimiter(15 * 60_000, 60);