// Consent decisions follow BIS DX 7.4 / 7.6: pending -> approved | rejected; approved -> revoked. All logged.
import { test } from "node:test";
import assert from "node:assert/strict";
import { initialState, decide } from "../src/lib/access-store.ts";

test("approve a pending request and log it", () => {
  const s = decide(initialState(), "R1", "approved", "t1");
  assert.equal(s.requests.find((r) => r.id === "R1")!.status, "approved");
  assert.deepEqual(s.audit.at(-1), { at: "t1", action: "approved", request: "R1" });
});

test("reject a pending request", () => {
  const s = decide(initialState(), "R3", "rejected");
  assert.equal(s.requests.find((r) => r.id === "R3")!.status, "rejected");
});

test("revoke only after approval", () => {
  const s0 = initialState();
  assert.equal(decide(s0, "R1", "revoked"), s0, "cannot revoke a pending request");
  const s1 = decide(s0, "R4", "revoked");
  assert.equal(s1.requests.find((r) => r.id === "R4")!.status, "revoked");
});

test("decided requests cannot be changed again; unknown ids do nothing", () => {
  const s1 = decide(initialState(), "R2", "rejected");
  assert.equal(decide(s1, "R2", "approved"), s1);
  assert.equal(decide(s1, "NOPE", "approved"), s1);
});

test("the original state is never changed in place", () => {
  const s0 = initialState();
  const before = JSON.stringify(s0);
  decide(s0, "R1", "approved");
  assert.equal(JSON.stringify(s0), before);
});
