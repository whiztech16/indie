import { QueryClient } from "@tanstack/react-query";
import { removeCachedRelease } from "../src/lib/query-cache.ts";
import assert from "node:assert/strict";
import { File } from "node:buffer";
import test from "node:test";
import { safeHref, withScheme } from "../src/lib/forms.ts";
import { saveRelease } from "../src/features/releases/saveRelease.ts";

test("only explicit removal on a saved release clears the video", async () => {
  const bodies = [];
  const api = async (_, init) => {
    bodies.push(JSON.parse(init.body));
    return { id: "saved" };
  };
  const progress = { uploaded: new Map() };
  const media = { cover: null, snippet: null, video: null };
  const save = (id, remove) => saveRelease(api, async () => {}, progress, id, {}, media, remove);
  await save(undefined, true);
  await save("saved", false);
  await save("saved", true);
  media.video = new File([], "new.mp4");
  await save("saved", true);
  assert.deepEqual(bodies, [{}, {}, { removeVideo: true }, {}]);
});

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

test("save returns the last confirmed response without a follow-up detail request", async () => {
  const first = { id: "r" };
  const updated = { ...first, snippetUrl: "audio" };
  const progress = { uploaded: new Map() };
  const media = { cover: null, snippet: new File([], "silence.wav"), video: null };
  const result = await saveRelease(async () => first, async () => updated, progress, undefined, {}, media);
  assert.equal(result, updated);
  assert.equal(await saveRelease(async () => first, async () => assert.fail(), progress, "r", {}, media), first);
});

test("confirmed deletion preserves other releases, users and list age", () => {
  const client = new QueryClient();
  const list = [{ id: "a" }, { id: "b" }];
  client.setQueryData(["releases", "one"], list, { updatedAt: 42 });
  client.setQueryData(["releases", "two"], list);
  client.setQueryData(["release", "one", "a"], list[0]);
  client.setQueryData(["dashboard", "one", 30], {});
  removeCachedRelease(client, "one", "a");
  assert.equal(client.getQueryData(["release", "one", "a"]), undefined);
  assert.deepEqual(client.getQueryData(["releases", "one"]), [list[1]]);
  assert.equal(client.getQueryState(["releases", "one"]).dataUpdatedAt, 42);
  assert.deepEqual(client.getQueryData(["releases", "two"]), list);
  assert.equal(client.getQueryState(["dashboard", "one", 30]).isInvalidated, true);
  client.clear();
});
