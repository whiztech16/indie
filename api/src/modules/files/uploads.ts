import { timed } from "../../performance";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { PHOTO_LIMITS, UPLOAD_LIMITS } from "@indie/shared";
import type { RequestHandler } from "express";
import { z } from "zod";
import { env } from "../../env";
import { AppError, logError } from "../../errors";
import { r2 as configuredR2 } from "../../storage";
import { uploadMyPhoto } from "../artists/artists.service";
import { findRelease } from "../releases/releases.repository";
import { uploadCover, uploadSnippet, uploadVideoSnippet } from "../releases/releases.service";

const limits = {
  cover: UPLOAD_LIMITS.coverBytes,
  snippet: UPLOAD_LIMITS.snippetBytes,
  video: UPLOAD_LIMITS.videoSnippetBytes,
  photo: PHOTO_LIMITS.bytes,
};
const handlers = { cover: uploadCover, snippet: uploadSnippet, video: uploadVideoSnippet };
const releaseKind = z.enum(["cover", "snippet", "video"]);
const request = z.strictObject({ size: z.int().positive() });
const ticket = request.extend({ id: z.uuid(), expires: z.int(), signature: z.string().regex(/^[a-f0-9]{64}$/) });
const PUT_SECONDS = 300;
// Bound simultaneous staged reads per API process while validation buffers the file.
const pending = new Set<string>();
const MAX_PENDING_BYTES = 2 * UPLOAD_LIMITS.videoSnippetBytes;
let pendingBytes = 0;

// An upload ticket is bound to the authenticated artist, target, kind, and revision.
// Only the API chooses the temporary and permanent object keys.
export function uploadHandler(target: "release" | "photo", action: "sign" | "complete"): RequestHandler {
  return async (req, res) => {
    const { artist, user } = req;
    if (!artist || !user) throw new AppError(403, "Finish setting up your profile first");
    const kind = target === "photo" ? "photo" : releaseKind.parse(req.params.kind);
    const release = kind === "photo" ? null : await timed("release", () => findRelease(artist.id, z.uuid().parse(req.params.id)));
    if (kind !== "photo" && !release) throw new AppError(404, "Release not found");
    if (release && kind !== "cover" && !release.snippetRightsConfirmedAt) {
      throw new AppError(409, "Please confirm you own the snippet first.");
    }

    const now = Math.floor(Date.now() / 1000);
    const input = action === "sign"
      ? { ...request.parse(req.body), id: randomUUID(), expires: now + 2 * PUT_SECONDS }
      : ticket.parse(req.body);
    if (input.size > limits[kind]) throw new AppError(413, "That file is too large.");
    const r2 = configuredR2;
    if (!r2) {
      if (action === "complete") throw new AppError(409, "Direct uploads are disabled.");
      res.json({ mode: "local" });
      return;
    }
    const key = `indie-staging/${artist.id}/${release?.id ?? "profile"}/${kind}/${input.id}`;
    const revision = (release ?? artist).updatedAt.toISOString();
    const signature = createHmac("sha256", env.FILE_SIGNING_SECRET)
      .update(JSON.stringify([key, input.size, input.expires, revision]))
      .digest();
    if (!("signature" in input)) {
      const url = await timed("signPut", () => r2.uploadUrl(key, input.size, PUT_SECONDS));
      res.json({ mode: "r2", url, ticket: { ...input, signature: signature.toString("hex") } });
      return;
    }
    if (input.expires <= now || !timingSafeEqual(signature, Buffer.from(input.signature, "hex"))) {
      throw new AppError(409, "Upload expired or the record changed. Please retry.");
    }
    if (pending.has(key)) throw new AppError(409, "Upload already being processed.");
    if (pendingBytes + input.size > MAX_PENDING_BYTES) {
      throw new AppError(503, "Media processing is busy. Please retry.");
    }
    pending.add(key);
    pendingBytes += input.size;
    try {
      const { data, etag } = await timed("readR2", () => r2.readUpload(key, input.size)).catch(() => {
        throw new AppError(422, "Upload missing or incomplete. Please retry.");
      });
      const source = { key, etag, revision };
      const result = kind === "photo"
        ? await uploadMyPhoto(user, data, source)
        : await handlers[kind](artist, release!.id, data, source);
      res.json(result);
    } finally {
      pending.delete(key);
      pendingBytes -= input.size;
      await r2.remove(key).catch(error => logError(error, { where: "stagingCleanup" }));
    }
  };
}
