import { startStage } from "./performance";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { clerkMiddleware } from "@clerk/express";
import { env } from "./env";
import { errorHandler } from "./errors";
import { apiRateLimit } from "./middleware/rate-limit";
import { requestLogger } from "./middleware/request-logger";
import { artistsRouter } from "./modules/artists/artists.routes";
import { authRouter } from "./modules/auth/auth.routes";
import { onboardingRouter } from "./modules/onboarding/onboarding.routes";
import { webhooksRouter } from "./modules/webhooks/webhooks.routes";
import { filesRouter } from "./modules/files/files.routes";
import { releasesRouter } from "./modules/releases/releases.routes";
import { dashboardRouter } from "./modules/dashboard/dashboard.routes";

const appOrigin = new URL(env.APP_URL).origin;
const authorizedParties = env.NODE_ENV === "development" ? undefined : [appOrigin];

export const app = express();

if (env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.use(helmet());
app.use(requestLogger);
app.use(cors({ origin: appOrigin, credentials: true }));

if (env.CLERK_WEBHOOK_SIGNING_SECRET) {
  app.use("/api/webhooks", webhooksRouter);
}

const clerk = clerkMiddleware({ authorizedParties });
app.use((req, res, next) => {
  const end = startStage("clerk");
  return clerk(req, res, err => {
    end();
    next(err);
  });
});
app.use("/api", apiRateLimit);
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

const v1 = express.Router();
v1.use("/auth", authRouter);
v1.use("/artists", artistsRouter);
v1.use("/onboarding", onboardingRouter);
v1.use("/releases", releasesRouter);
v1.use("/files", filesRouter);
v1.use("/dashboard", dashboardRouter);

app.use("/api/v1", v1);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use(errorHandler);