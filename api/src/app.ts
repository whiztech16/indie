import express from "express";
import cors from "cors";
import helmet from "helmet";
import { clerkMiddleware } from "@clerk/express";
import { env } from "./env";
import { errorHandler } from "./errors";
import { authRouter } from "./modules/auth/auth.routes";

const appOrigin = new URL(env.APP_URL).origin;

export const app = express();

app.use(helmet());
app.use(cors({ origin: appOrigin, credentials: true }));
app.use(express.json({ limit: "100kb" }));
app.use(clerkMiddleware({ authorizedParties: [appOrigin] }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

const v1 = express.Router();
v1.use("/auth", authRouter);

app.use("/api/v1", v1);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use(errorHandler);