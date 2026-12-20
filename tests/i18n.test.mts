// Every t("key") used in the app must exist in i18n.ts with non-empty English and Hindi.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../", import.meta.url).pathname;
const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");
const entry = /^\s*'([\w.\-]+)':\s*\{\s*en:\s*(['"`])((?:\\.|(?!\2).)*)\2,\s*hi:\s*(['"`])((?:\\.|(?!\4).)*)\4\s*\}/gm;
export const keys = new Map<string, { en: string; hi: string }>();
for (const m of i18n.matchAll(entry)) keys.set(m[1], { en: m[3], hi: m[5] });

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.(tsx?|mts)$/.test(f) ? [p] : [];
  });
}

test("translation file parses and has no duplicates", () => {
  const all = [...i18n.matchAll(/^\s*'([\w.\-]+)':\s*\{/gm)].map((m) => m[1]);
  assert.ok(all.length > 100);
  assert.equal(new Set(all).size, all.length, "duplicate keys");
  assert.equal(keys.size, all.length, "some entries could not be parsed");
});

test("every key has English and Hindi text, and Hindi is really Hindi", () => {
  for (const [k, v] of keys) {
    assert.ok(v.en.trim(), `${k}: empty English`);
    assert.ok(v.hi.trim(), `${k}: empty Hindi`);
    // Short codes like "AQI" may stay Latin; anything with 3+ words must contain Devanagari.
    if (v.en.split(" ").length >= 3) assert.match(v.hi, /[\u0900-\u097F]/, `${k}: Hindi text has no Devanagari`);
  }
});

test("placeholders match between English and Hindi", () => {
  for (const [k, v] of keys) {
    const ph = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
    assert.equal(ph(v.hi), ph(v.en), `${k}: {placeholders} differ`);
  }
});

test("every t('...') key used in src exists", () => {
  const missing: string[] = [];
  for (const f of files(join(root, "src"))) {
    for (const m of readFileSync(f, "utf8").matchAll(/\bt\(\s*["']([\w-]+\.[\w.\-]+)["']/g)) {
      if (!keys.has(m[1])) missing.push(`${m[1]} (${f.replace(root, "")})`);
    }
  }
  assert.deepEqual(missing, []);
});

test("menu labels exist", () => {
  const src = readFileSync(join(root, "src/components/MobileLayout.tsx"), "utf8");
  for (const m of src.matchAll(/labelKey:\s*"([\w.]+)"/g)) assert.ok(keys.has(m[1]), m[1]);
});
