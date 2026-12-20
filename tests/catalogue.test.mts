// Catalogue rules from the BIS Data Exchange draft: Table 4 labels, Table 8 types, providers, consent.
import { test } from "node:test";
import assert from "node:assert/strict";
import { DATASETS, PROVIDERS, CONSUMERS, LABELS, needsConsent } from "../src/lib/catalogue.ts";
import { searchDatasets } from "../src/lib/data-filter.ts";
import { HOSPITALS, AREAS, POWER_CUTS, AQI_BY_AREA } from "../src/lib/city-data.ts";
import { ALERTS } from "../src/lib/alerts.ts";

const deva = /[\u0900-\u097F]/;

test("every dataset has a known provider, a Table 4 label and a Table 8 type", () => {
  const types = ["file", "table", "message", "messageStream", "mediaStream"];
  for (const d of DATASETS) {
    assert.ok(PROVIDERS.some((p) => p.id === d.provider), `${d.id}: unknown provider`);
    assert.ok(LABELS.includes(d.label), d.id);
    assert.ok(types.includes(d.type), d.id);
    assert.ok(d.attributes.length > 0, d.id);
    assert.match(d.api, /^\//, d.id);
  }
});

test("ids are unique", () => {
  for (const list of [DATASETS, PROVIDERS, CONSUMERS, HOSPITALS, AREAS, ALERTS]) {
    const ids = list.map((x: { id: string }) => x.id);
    assert.equal(new Set(ids).size, ids.length);
  }
});

test("every name and description has English and Hindi", () => {
  const named = [
    ...DATASETS.flatMap((d) => [d.name, d.description]),
    ...PROVIDERS.map((p) => p.name),
    ...CONSUMERS.flatMap((c) => [c.name, c.purpose]),
    ...HOSPITALS.map((h) => h.name),
    ...AREAS.map((a) => a.name),
  ];
  for (const n of named) {
    assert.ok(n.en.trim(), JSON.stringify(n));
    assert.match(n.hi, deva, JSON.stringify(n));
  }
});

test("only public data is served without consent", () => {
  assert.equal(needsConsent("public"), false);
  for (const l of ["protected", "private", "confidential"] as const) assert.equal(needsConsent(l), true);
});

test("there is at least one dataset at every label, so officials can see each case", () => {
  for (const l of LABELS) assert.ok(DATASETS.some((d) => d.label === l), l);
});

test("alerts point to real datasets", () => {
  for (const a of ALERTS) assert.ok(DATASETS.some((d) => d.id === a.dataset), a.id);
});

test("city data references known areas; hospital beds are sane", () => {
  for (const c of POWER_CUTS) assert.ok(AREAS.some((a) => a.id === c.area), c.area);
  for (const a of AQI_BY_AREA) assert.ok(AREAS.some((x) => x.id === a.area), a.area);
  for (const h of HOSPITALS) assert.ok(h.bedsFree >= 0 && h.bedsFree <= h.bedsTotal, h.id);
});

test("search finds by Hindi, English, department and label", () => {
  assert.ok(searchDatasets(DATASETS, PROVIDERS, "बेड", null).some((d) => d.id === "hospital-beds"));
  assert.ok(searchDatasets(DATASETS, PROVIDERS, "kesco", null).some((d) => d.id === "power-shutdowns"));
  assert.deepEqual(searchDatasets(DATASETS, PROVIDERS, "", "confidential").map((d) => d.id), ["cctv-junctions"]);
  assert.equal(searchDatasets(DATASETS, PROVIDERS, "zzzz", null).length, 0);
});
