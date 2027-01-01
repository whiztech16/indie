import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import process from "node:process";
import test from "node:test";

// Fake Clerk instance for signed-out requests. Never use developer credentials here.
const fakeDomain = Buffer.from("clerk.example.com$").toString("base64");
Object.assign(process.env, {
  NODE_ENV: "test",
  APP_URL: "http://localhost:5173",
  DATABASE_URL: "postgres://localhost:1/unused",
  CLERK_PUBLISHABLE_KEY: `pk_test_${fakeDomain}`,
  CLERK_SECRET_KEY: `sk_test_${randomBytes(32).toString("hex")}`,
  CLERK_WEBHOOK_SIGNING_SECRET: "",
  FILE_SIGNING_SECRET: randomBytes(32).toString("hex"),
  STORAGE_DRIVER: "local",
});

test("Clerk protects private API routes while health stays public", async t => {
  const { app } = await import("../src/app.ts");
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port + "/api";
  assert.equal((await globalThis.fetch(base + "/health")).status, 200);
  const paths = ["/auth/me", "/releases", "/dashboard"];
  for (const target of ["/releases/example/video", "/artists/me/photo"]) {
    paths.push(target + "/upload-url", target + "/complete-upload");
  }
  for (const path of paths) {
    const method = path.endsWith("upload-url") || path.endsWith("complete-upload") ? "POST" : "GET";
    const response = await globalThis.fetch(base + "/v1" + path, { method });
    assert.equal(response.status, 401, path);
    assert.equal(response.headers.get("cache-control"), "private, no-store");
    assert.deepEqual(await response.json(), { error: "Not signed in" });
  }
});

test("release video removal preserves audio and artwork and cleans up only after success", async t => {
  const { pool, releases } = await import("@indie/db");
  const { updateReleaseSchema } = await import("@indie/shared");
  const { updateMyRelease } = await import("../src/modules/releases/releases.service.ts");
  const { storage } = await import("../src/storage.ts");
  const columns = Object.keys(releases).filter(key => releases[key]?.table === releases);
  assert.ok(columns.includes("videoSnippetKey"));
  const artist = { id: "artist" };
  const row = { id: "release", artistId: artist.id, coverKey: "cover", snippetKey: "audio", videoSnippetKey: "video" };
  const removed = [];
  t.mock.method(storage, "remove", async key => { removed.push(key); });
  t.mock.method(storage, "signedUrl", key => key);
  let conflict = true;
  t.mock.method(pool, "query", async (query, values) => {
    if (query.text.startsWith("update")) {
      assert.match(query.text, /set "video_snippet_key" = /);
      assert.ok(values.includes(artist.id) && values.includes(row.id) && values.includes("video"));
      if (conflict) return { rows: [] };
      row.videoSnippetKey = null;
    }
    return { rows: [columns.map(key => row[key] ?? null)] };
  });
  const remove = () => updateMyRelease(artist, row.id, updateReleaseSchema.parse({ removeVideo: true }));
  await assert.rejects(remove(), { status: 409 });
  assert.deepEqual(removed, []);
  conflict = false;
  const updated = await remove();
  assert.equal(updated.videoSnippetUrl, null);
  assert.equal(updated.coverUrl, "cover");
  assert.equal(updated.snippetUrl, "audio");
  await remove();
  assert.deepEqual(removed, ["video"]);
});

test("a single account query handles missing, incomplete and completed artist profiles", async t => {
  const { pool, users, artists } = await import("@indie/db");
  const { resolveAccount, getCurrentUser } = await import("../src/modules/auth/auth.service.ts");
  const { requireOnboarded } = await import("../src/middleware/require-onboarded.ts");
  const clerkId = randomBytes(16).toString("hex");
  const user = { id: "owner", clerkUserId: clerkId };
  const profile = { id: "profile", userId: user.id, onboardingStep: 2 };
  const columns = (table, record) => Object.keys(table)
    .filter(key => table[key]?.table === table)
    .map(key => record?.[key] ?? null);
  let artist;
  const lookup = t.mock.method(pool, "query", async (query, values) => {
    assert.match(query.text, /left join "artists" on "artists"."user_id" = "users"."id"/);
    assert.deepEqual(values, [clerkId]);
    return { rows: [[...columns(users, user), ...columns(artists, artist)]] };
  });
  const check = req => {
    let status;
    requireOnboarded(req, {}, err => { status = err?.status ?? 200; });
    return status;
  };
  for (artist of [null, profile, { ...profile, onboardingCompletedAt: new Date(), onboardingStep: 4 }]) {
    const account = await resolveAccount(clerkId);
    const view = getCurrentUser(account.user, account.artist);
    assert.equal(view.onboardingStep, artist?.onboardingStep ?? 0);
    assert.equal(view.onboardingComplete, Boolean(artist?.onboardingCompletedAt));
    assert.equal(check(account), view.onboardingComplete ? 200 : 403);
  }
  assert.equal(check({ user, artist: { userId: "other", onboardingCompletedAt: new Date() } }), 403);
  assert.equal(lookup.mock.callCount(), 3);
});

test("dashboard skips recent campaigns when the summary is empty", async t => {
  const { pool } = await import("@indie/db");
  const { getDashboard } = await import("../src/modules/dashboard/dashboard.service.ts");
  const query = t.mock.method(pool, "query", async () => ({
    rows: [{ totalCampaigns: 0, hasReleases: true, activeCampaigns: 0, sent: 0, replies: 0,
      winCount: 0, sentBefore: 0, repliesBefore: 0, winsBefore: 0, researched: 0,
      approved: 0, sentTargets: 0, replied: 0, won: 0 }],
  }));
  const result = await getDashboard({ id: "owner", stageName: "Test" }, 30);
  assert.equal(query.mock.callCount(), 1);
  assert.deepEqual(result.campaigns, []);
  assert.equal(result.hasReleases, true);
  assert.deepEqual(result.trends, { outreachSent: null, replies: null, wins: null });
});

test("profile bootstrap is opt-in and uses the public profile projection", async () => {
  const { me } = await import("../src/modules/auth/auth.controller.ts");
  const user = { id: "user" };
  const artist = { userId: user.id, stageName: "Test", onboardingCompletedAt: new Date() };
  const read = async (query, profile) => {
    let data;
    await me({ user, artist: profile, query }, { json(value) { data = value; } }, assert.fail);
    return data;
  };
  assert.equal("artist" in await read({}, artist), false);
  assert.equal((await read({ include: "artist" }, undefined)).artist, null);
  const data = await read({ include: "artist" }, artist);
  assert.equal(data.artist.stageName, "Test");
  assert.equal("userId" in data.artist, false);
  assert.equal("photoKey" in data.artist, false);
});
