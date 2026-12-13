import type { RequestHandler } from "express";

// Log full endpoint path without query strings, headers, bodies, or stacks
export const requestLogger: RequestHandler = (req, res, next) => {
  const start = performance.now();
  const path = (req.originalUrl || req.path).split("?")[0];

  res.on("finish", () => {
    const durationMs = Math.round(performance.now() - start);
    console.log(`${req.method} ${path} ${res.statusCode} ${durationMs}ms`);
  });

  next();
};
