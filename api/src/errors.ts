import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";

export class AppError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "AppError";
    this.status = status;
  }
}

export function logError(err: unknown, context: Record<string, unknown> = {}) {
  const e = err as { name?: string; code?: string; cause?: { code?: string } } | null | undefined;
  console.error(
    JSON.stringify({
      ...context,
      level: "error",
      name: e?.name ?? "UnknownError",
      code: e?.code ?? e?.cause?.code,
    }),
  );
}

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof AppError) {
    res.status(err.status).json({ error: err.message });
    return;
  }

  if (err instanceof ZodError) {
    const fields = err.issues.map((i) => ({ path: i.path.join("."), message: i.message }));
    res.status(400).json({ error: "Invalid request", fields });
    return;
  }

  const status = (err as { status?: number } | null | undefined)?.status;
  if (status === 413) {
    res.status(413).json({ error: "That file is too large." });
    return;
  }
  if (typeof status === "number" && status >= 400 && status < 500) {
    res.status(status).json({ error: "Bad request" });
    return;
  }

  logError(err, { method: req.method, path: (req.originalUrl || req.path).split("?")[0] });
  res.status(500).json({ error: "Something went wrong" });
};