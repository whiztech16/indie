import { QueryClient } from "@tanstack/react-query";
import { listedRelease, loadAccount } from "../src/lib/query-cache.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { createAuthNavigate, signInErrorMessage } from "../src/features/auth/utils.ts";

test("Clerk SSO preserves the decorated app route and replaces callback history", () => {
  const calls = [];
  const navigate = createAuthNavigate((...args) => calls.push(args), "/app");
  navigate({ decorateUrl: path => path + "?welcome=1" });
  assert.deepEqual(calls, [["/app?welcome=1", { replace: true }]]);
});

test("Clerk credential errors use the same public message", () => {
  for (const code of ["form_password_incorrect", "form_identifier_not_found"]) {
    assert.equal(signInErrorMessage({ code }), "Incorrect email or password.");
  }
});

test("account bootstrap seeds only the signed-in artist and reuses the response", async () => {
  const client = new QueryClient();
  const artist = { stageName: "Test" };
  const me = await loadAccount(client, "one", async () => ({ onboardingComplete: true, artist }));
  assert.deepEqual(me, { onboardingComplete: true });
  const data = await client.fetchQuery({
    queryKey: ["artist", "one"], staleTime: 60000, queryFn: () => assert.fail("duplicate profile request"),
  });
  assert.deepEqual(data, artist);
  assert.equal(client.getQueryData(["artist", "two"]), undefined);
  await loadAccount(client, "two", async () => ({ artist: null }));
  assert.equal(client.getQueryData(["artist", "two"]), null);
  client.clear();
});

test("late account responses preserve newer profile changes", async () => {
  const client = new QueryClient();
  const key = ["artist", "one"];
  await loadAccount(client, "one", async () => {
    client.setQueryData(key, { stageName: "New" });
    return { artist: { stageName: "Old" } };
  });
  assert.deepEqual(client.getQueryData(key), { stageName: "New" });
  client.clear();
});

test("release previews reuse only matching valid lists with their original timestamp", async () => {
  const client = new QueryClient();
  const key = ["releases", "one"];
  const item = { id: "r" };
  client.setQueryData(key, [item], { updatedAt: 1234 });
  assert.deepEqual(listedRelease(client, "one", "r"), { item, updatedAt: 1234 });
  assert.equal(listedRelease(client, "two", "r"), undefined);
  assert.equal(listedRelease(client, "one", "missing"), undefined);
  await client.invalidateQueries({ queryKey: key });
  assert.equal(listedRelease(client, "one", "r"), undefined);
  client.clear();
});
