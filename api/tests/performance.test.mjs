import console from "node:console";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { createLogger, profilePool, timed } from "../src/performance.ts";

const secret = randomUUID();
function request(enabled, work) {
  const req = {
    method: "GET", originalUrl: "/api/v1/releases/" + secret + "?signature=" + secret,
    route: { path: "/:id" }, headers: { authorization: secret }, body: { secret },
  };
  const res = Object.assign(new EventEmitter(), { statusCode: 200 });
  return new Promise((resolve, reject) => {
    createLogger(enabled, 300, 100)(req, res, () => {
      work().then(() => {
        res.emit("finish");
        resolve();
      }).catch(reject);
    });
  });
}

function capture(t) {
  const lines = [];
  t.mock.method(console, "log", (...args) => lines.push(args.join(" ")));
  t.after(() => assert.ok(!lines.join("").includes(secret)));
  return lines;
}

test("overlapping requests isolate queries and omit IDs, signatures and query values", async t => {
  const lines = capture(t);
  const pool = { async query(value) { return value; } };
  profilePool(pool);
  await Promise.all([1, 3].map(count => request(true, async () => {
    await timed("user", () => Promise.all(Array.from({ length: count }, () => pool.query(secret))));
  })));
  const profiles = lines.map(line => JSON.parse(line));
  assert.deepEqual(profiles.map(row => row.queries).sort(), [1, 3]);
  for (const row of profiles) {
    assert.equal(row.route, "releases/:id");
    assert.ok(row.stages.user >= 0 && row.dbWallMs >= 0);
    assert.equal(row.queries, row.queryMs.length);
  }
});

test("failed operations keep their original error without logging its contents", async t => {
  const lines = capture(t);
  const failure = new Error(secret);
  const pool = { async query() { throw failure; } };
  profilePool(pool);
  await request(true, async () => {
    await assert.rejects(timed("artist", () => pool.query()), error => error === failure);
  });
  const row = JSON.parse(lines[0]);
  assert.equal(row.queries, 1);
  assert.ok(row.stages.artist >= 0);
});

test("disabled profiling keeps only the sanitized access log", async t => {
  const lines = capture(t);
  await request(false, async () => assert.equal(await timed("readR2", async () => 42), 42));
  assert.match(lines[0], /^GET releases\/:id 200 [\d.]+ms$/);
});
