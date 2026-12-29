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
