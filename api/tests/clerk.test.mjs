import assert from "node:assert/strict";
import { once } from "node:events";
import process from "node:process";
import test from "node:test";

// Use the real middleware with isolated settings and no external account.
Object.assign(process.env, {
  NODE_ENV: "test",
  APP_URL: "http://localhost:5173",
  DATABASE_URL: "postgres://localhost:1/unused",
  CLERK_PUBLISHABLE_KEY: "pk_test_Y2xlcmsuZXhhbXBsZS5jb20k",
  CLERK_SECRET_KEY: "sk_test_unused",
  FILE_SIGNING_SECRET: "test-only".repeat(5),
  STORAGE_DRIVER: "local",
});

test("Clerk protects private API routes while health stays public", async t => {
  const { app } = await import("../src/app.ts");
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port + "/api";
  assert.equal((await globalThis.fetch(base + "/health")).status, 200);
  for (const path of ["/auth/me", "/releases", "/dashboard"]) {
    const response = await globalThis.fetch(base + "/v1" + path);
    assert.equal(response.status, 401, path);
    assert.equal(response.headers.get("cache-control"), "private, no-store");
    assert.deepEqual(await response.json(), { error: "Not signed in" });
  }
});
