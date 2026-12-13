import { verifyWebhook } from "@clerk/express/webhooks";
import express, { Router } from "express";
import { env } from "../../env";
import { AppError } from "../../errors";
import { handleClerkEvent } from "./webhooks.service";

export const webhooksRouter = Router();

webhooksRouter.post("/clerk", express.raw({ type: "application/json" }), async (req, res, next) => {
  let event;
  try {
    event = await verifyWebhook(req, { signingSecret: env.CLERK_WEBHOOK_SIGNING_SECRET });
  } catch {
    next(new AppError(400, "Invalid webhook"));
    return;
  }

  try {
    await handleClerkEvent(event);
    res.status(200).json({ received: true });
  } catch (err) {
    next(err);
  }
});