import assert from "node:assert/strict";
import { File } from "node:buffer";
import test from "node:test";
import { safeHref, withScheme } from "../src/lib/forms.ts";
import { saveRelease } from "../src/features/releases/saveRelease.ts";

test("streaming links accept web URLs and reject credentials or invalid destinations", () => {
  assert.equal(safeHref(withScheme(" example.com/song ")), "https://example.com/song");
  assert.equal(safeHref("http://example.com/song"), "http://example.com/song");
  for (const url of ["", "https://", "https://user:pass@example.com", "data:text/plain,test"]) {
    assert.equal(safeHref(url), null);
  }
});

test("retry resumes the saved release and uploads only failed or changed files", async () => {
  const progress = { uploaded: new Map() };
  const methods = [];
  const files = [];
  const api = async (path, init) => {
    methods.push([init.method, path]);
    return { id: "saved" };
  };
  const upload = async (path) => {
    files.push(path);
    if (files.length === 2) throw new Error("Interrupted");
  };
  const media = { cover: new File([], "art.jpg"), snippet: new File([], "song.mp3"), video: null };
  const save = () => saveRelease(api, upload, progress, progress.id, {}, media);
  await assert.rejects(save(), /Interrupted/);
  await save();
  media.cover = new File([], "replacement.jpg");
  await save();
  assert.deepEqual(methods, [
    ["POST", "/releases"],
    ["PATCH", "/releases/saved"],
    ["PATCH", "/releases/saved"],
  ]);
  assert.deepEqual(files, ["cover", "snippet", "snippet", "cover"].map(k => "/releases/saved/" + k));
});
