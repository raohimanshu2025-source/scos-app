// Same UI rules as RozanaPay: no text under 11 px, tap targets at least 44 px, zoom allowed, demo label everywhere.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../", import.meta.url).pathname;
function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.tsx$/.test(f) ? [p] : [];
  });
}
const tsx = files(join(root, "src")).map((f) => ({ f: f.replace(root, ""), s: readFileSync(f, "utf8") }));

test("no text smaller than 11 px", () => {
  for (const { f, s } of tsx) {
    const m = s.match(/text-\[(\d+)px\]/g) || [];
    for (const x of m) assert.ok(Number(x.match(/\d+/)![0]) >= 11, `${f}: ${x}`);
  }
});

test("small square buttons are at least 44 px (w-11 h-11)", () => {
  for (const { f, s } of tsx) {
    assert.ok(!/<button[^>]*\b(w-9 h-9|w-10 h-10|h-9 w-9|h-10 w-10)\b/.test(s), `${f}: button under 44 px`);
  }
});

test("zoom is allowed (no maximum-scale / user-scalable=no)", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  assert.ok(!/maximum-scale|user-scalable\s*=\s*no/.test(html));
});

test("no English-only Loading text", () => {
  for (const { f, s } of tsx) assert.ok(!/>\s*Loading/.test(s), f);
});

test("every signed-in screen uses MobileLayout, which shows the demo banner", () => {
  assert.match(readFileSync(join(root, "src/components/MobileLayout.tsx"), "utf8"), /<DemoBanner \/>/);
  assert.match(readFileSync(join(root, "src/pages/Welcome.tsx"), "utf8"), /<DemoBanner \/>/);
});

test("never claims to be live, official or certified", () => {
  const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");
  const en = [...i18n.matchAll(/en:\s*'([^']*)'/g)].map((m) => m[1]).join(" ");
  assert.ok(!/\b(live data|official app|certified|government approved|real-time)\b/i.test(en));
});

test("security headers: strict CSP, and the mic is allowed for this site (Ask by voice)", () => {
  const h = readFileSync(join(root, "public/_headers"), "utf8");
  assert.match(h, /Permissions-Policy:.*microphone=\(self\)/);
  assert.match(h, /Content-Security-Policy:.*default-src 'self'.*script-src 'self';/);
  assert.match(h, /frame-ancestors 'none'/);
});
