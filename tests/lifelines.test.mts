// City lifelines board: 8 lifelines, fixed rules on the demo data, every key translated.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { lifelines, statusCount } from "../src/lib/lifelines.ts";

const i18n = readFileSync(new URL("../src/lib/i18n.ts", import.meta.url), "utf8");
const has = (k: string) => i18n.includes(`'${k}':`);

test("8 lifelines in FEMA order, each once", () => {
  assert.deepEqual(lifelines().map((l) => l.id), ["safety", "food", "health", "energy", "comms", "transport", "hazmat", "water"]);
});

test("statuses from the demo data", () => {
  const s = Object.fromEntries(lifelines().map((l) => [l.id, l.status]));
  assert.equal(s.health, "green");     // 42 beds free
  assert.equal(s.energy, "yellow");    // 2 planned cuts
  assert.equal(s.transport, "yellow"); // 3 roads closed
  assert.equal(s.safety, "yellow");    // high flood alert
  assert.equal(s.water, "yellow");     // water alert + drain 82%
  for (const id of ["food", "comms", "hazmat"]) assert.equal(s[id], "grey"); // no data in the app
  const ls = lifelines();
  assert.equal(statusCount(ls, "green") + statusCount(ls, "yellow") + statusCount(ls, "red") + statusCount(ls, "grey"), 8);
});

test("every name, status word and reason has Hindi + English text", () => {
  for (const l of lifelines()) { assert.ok(has(`ll.${l.id}`), l.id); assert.ok(has(l.why), l.why); }
  for (const s of ["green", "yellow", "red", "grey"]) assert.ok(has(`ll.s.${s}`), s);
  for (const k of ["ll.why.healthLow", "ll.why.healthNone", "ll.title", "ll.note"]) assert.ok(has(k), k);
});

test("grey lifelines do not link anywhere; others open a City section", () => {
  for (const l of lifelines()) assert.equal(l.status === "grey", !l.focus, l.id);
});
