import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { randomBytes, randomUUID } from "node:crypto";
import process from "node:process";
import test from "node:test";

// This file runs in its own Node test process. No real service credentials or database.
const random = () => randomBytes(32).toString("hex");
Object.assign(process.env, {
  NODE_ENV: "test", APP_URL: "http://localhost:5173",
  DATABASE_URL: "postgres://localhost:1/unused",
  CLERK_PUBLISHABLE_KEY: random(), CLERK_SECRET_KEY: random(),
  FILE_SIGNING_SECRET: random(), STORAGE_DRIVER: "r2",
  R2_ACCOUNT_ID: randomUUID().replaceAll("-", ""), R2_BUCKET: "test-" + randomUUID(),
  R2_ACCESS_KEY_ID: random(), R2_SECRET_ACCESS_KEY: random(),
});

const { r2, storage } = await import("../src/storage.ts");
const { uploadHandler } = await import("../src/modules/files/uploads.ts");
const { pool, releases } = await import("@indie/db");
const { toView } = await import("../src/modules/releases/releases.service.ts");
const artist = { id: randomUUID(), updatedAt: new Date() };
const user = { id: randomUUID() };
const release = { id: randomUUID(), artistId: artist.id, updatedAt: new Date(), snippetRightsConfirmedAt: new Date() };
const params = { id: release.id, kind: "cover" };
const res = { json(data) { this.data = data; } };
const invoke = handler => async (req, response) => { await handler(req, response); return response.data; };
const sign = invoke(uploadHandler("release", "sign"));
const complete = invoke(uploadHandler("release", "complete"));
const req = { artist, user, params, body: { size: 128 } };

function stubRelease(t, record = release) {
  const cols = Object.keys(releases).filter(key => releases[key]?.table === releases);
  t.mock.method(pool, "query", async (query, values) => {
    assert.ok(query.text.startsWith("select"));
    const own = values.includes(record.artistId) && values.includes(record.id);
    return { rows: own ? [cols.map(k => record[k] ?? null)] : [] };
  });
}

test("private URLs, signed length, and legacy local media", async t => {
  stubRelease(t);
  const plan = await sign(req, res);
  const url = new globalThis.URL(plan.url);
  assert.equal(plan.mode, "r2");
  assert.equal(url.searchParams.get("X-Amz-Expires"), "300");
  assert.match(url.searchParams.get("X-Amz-SignedHeaders"), /content-length;content-type;host/);
  assert.ok(url.pathname.includes("/indie-staging/" + artist.id + "/" + release.id + "/cover/"));
  assert.ok(!JSON.stringify(plan).includes(process.env.R2_SECRET_ACCESS_KEY));
  const key = artist.id + "/cover/" + randomUUID() + ".jpg";
  const view = await toView({ ...release, coverKey: key, snippetKey: "r2/" + artist.id + "/snippet/" + randomUUID() + ".wav" });
  assert.ok(view.coverUrl.startsWith("/api/v1/files/"));
  assert.ok(view.snippetUrl.includes(".r2.cloudflarestorage.com/"));
});

test("rejects oversize, other artists, missing rights and altered tickets", async t => {
  stubRelease(t, { ...release, snippetRightsConfirmedAt: null });
  await assert.rejects(sign({ ...req, body: { size: 6000000 } }, res), { status: 413 });
  await assert.rejects(sign({ ...req, artist: { ...artist, id: randomUUID() } }, res), { status: 404 });
  await assert.rejects(sign({ ...req, params: { ...params, kind: "video" } }, res), { status: 409 });
  const { ticket } = await sign(req, res);
  for (const change of [{ size: 129 }, { expires: 0 }, { id: randomUUID() }]) {
    await assert.rejects(complete({ ...req, body: { ...ticket, ...change } }, res), { status: 409 });
  }
  await assert.rejects(uploadHandler("photo", "complete")({ ...req, body: ticket }, res), { status: 409 });
});

test("invalid staged artwork is cleaned up without promotion", async t => {
  stubRelease(t);
  const { ticket } = await sign(req, res);
  t.mock.method(r2, "readUpload", async () => ({ data: Buffer.alloc(128), etag: random() }));
  const promote = t.mock.method(r2, "promote", async () => {});
  const remove = t.mock.method(r2, "remove", async () => {});
  await assert.rejects(complete({ ...req, body: ticket }, res), { status: 400 });
  assert.equal(promote.mock.callCount(), 0);
  assert.equal(remove.mock.callCount(), 1);
  assert.ok(remove.mock.calls[0].arguments[0].endsWith(ticket.id));
});

test("valid profile photo promotion is private and cannot be replayed after revision change", async t => {
  const { artists } = await import("@indie/db");
  const cols = Object.keys(artists).filter(key => artists[key]?.table === artists);
  const record = { ...artist, userId: user.id, onboardingCompletedAt: new Date() };
  t.mock.method(pool, "query", async (query, values) => {
    if (query.text.startsWith("update")) record.photoKey = values.find(v => typeof v === "string" && v.startsWith("r2/"));
    return { rows: [cols.map(k => record[k] ?? null)] };
  });
  const data = Buffer.alloc(128);
  Buffer.from("89504e470d0a1a0a0000000d494844520000040000000400", "hex").copy(data);
  const photoSign = invoke(uploadHandler("photo", "sign"));
  const photoComplete = invoke(uploadHandler("photo", "complete"));
  const { ticket } = await photoSign(req, res);
  t.mock.method(r2, "readUpload", async () => ({ data, etag: "test-version" }));
  const promote = t.mock.method(r2, "promote", async () => {});
  t.mock.method(r2, "remove", async () => {});
  t.mock.method(storage, "remove", async () => {});
  const result = await photoComplete({ ...req, body: ticket }, res);
  assert.ok(result.photoUrl.includes("/r2/" + artist.id + "/photo/"));
  assert.equal(promote.mock.calls[0].arguments[1], "test-version");
  assert.equal(promote.mock.calls[0].arguments[2], record.photoKey);
  await assert.rejects(photoComplete({ ...req, artist: { ...artist, updatedAt: new Date(0) }, body: ticket }, res), { status: 409 });
});

test("duplicate completion cannot start a second download or delete the in-flight object", async t => {
  stubRelease(t);
  const { ticket } = await sign(req, res);
  const input = { ...req, body: ticket };
  const read = t.mock.method(r2, "readUpload", async () => {
    await assert.rejects(complete(input, res), { status: 409 });
    assert.equal(remove.mock.callCount(), 0);
    return { data: Buffer.alloc(128), etag: random() };
  });
  const remove = t.mock.method(r2, "remove", async () => {});
  await assert.rejects(complete(input, res), { status: 400 });
  assert.equal(read.mock.callCount(), 1);
  assert.equal(remove.mock.callCount(), 1);
});

test("unexpected fields and invalid sizes are rejected before signing", async t => {
  stubRelease(t);
  const issue = t.mock.method(r2, "uploadUrl", async () => {});
  for (const body of [{size:0}, {size:1.5}, {size:100,key:"override"}]) {
    await assert.rejects(sign({ ...req, body }, res), { name: "ZodError" });
  }
  assert.equal(issue.mock.callCount(), 0);
});
