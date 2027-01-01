import path from "node:path";
import { Router } from "express";
import { AppError } from "../../errors";
import { localStorage as storage } from "../../storage";

const CONTENT_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  m4a: "audio/mp4",
  mp4: "video/mp4",
  mov: "video/quicktime",
  webm: "video/webm",
};

export const filesRouter = Router();

filesRouter.get("/:artistId/:kind/:file", (req, res, next) => {
  const key = `${req.params.artistId}/${req.params.kind}/${req.params.file}`;
  const expires = Number(req.query.expires);
  const signature = typeof req.query.sig === "string" ? req.query.sig : "";

  if (!storage.verify(key, expires, signature)) {
    next(new AppError(404, "File not found"));
    return;
  }

  const ext = path.extname(key).slice(1);
  const contentType =
    (Object.hasOwn(CONTENT_TYPES, ext) ? CONTENT_TYPES[ext] : undefined) ??
    "application/octet-stream";
  res.setHeader("Content-Type", contentType);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "private, max-age=300");
  res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
  res.sendFile(storage.pathFor(key), { dotfiles: "deny" }, (error) => {
    if (error && !res.headersSent) next(new AppError(404, "File not found"));
  });
});