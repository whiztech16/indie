import type { Artist } from "@indie/db";
import type { Request, RequestHandler } from "express";
import { AppError } from "../../errors";
import {
  createMyRelease,
  deleteMyRelease,
  getMyRelease,
  listMyReleases,
  updateMyRelease,
  uploadCover as uploadCoverFile,
  uploadSnippet as uploadSnippetFile,
  uploadVideoSnippet as uploadVideoSnippetFile,
} from "./releases.service";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function releaseId(req: Request): string {
  const id = req.params.id;
  if (typeof id !== "string" || !UUID.test(id)) throw new AppError(404, "Release not found");
  return id;
}

function handle(
  run: (artist: Artist, req: Request) => Promise<unknown>,
  status = 200,
): RequestHandler {
  return async (req, res, next) => {
    try {
      if (!req.artist) throw new AppError(403, "Finish setting up your profile first");
      const result = await run(req.artist, req);
      if (status === 204) res.status(204).end();
      else res.status(status).json(result);
    } catch (err) {
      next(err);
    }
  };
}

export const list = handle((artist) => listMyReleases(artist));
export const getOne = handle((artist, req) => getMyRelease(artist, releaseId(req)));
export const create = handle((artist, req) => createMyRelease(artist, req.body), 201);
export const update = handle((artist, req) => updateMyRelease(artist, releaseId(req), req.body));
export const remove = handle((artist, req) => deleteMyRelease(artist, releaseId(req)), 204);
export const uploadCover = handle((artist, req) =>
  uploadCoverFile(artist, releaseId(req), req.body),
);
export const uploadSnippet = handle((artist, req) =>
  uploadSnippetFile(artist, releaseId(req), req.body),
);
export const uploadVideoSnippet = handle((artist, req) =>
  uploadVideoSnippetFile(artist, releaseId(req), req.body),
);