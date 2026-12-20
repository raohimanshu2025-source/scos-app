// Real weather + air (Open-Meteo): CPCB AQI maths, parsing, and that answers name the source.
import { test } from "node:test";
// Tiny in-memory localStorage so the language switch works in node.
const mem = new Map<string, string>();
(globalThis as any).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) };
(globalThis as any).window ??= { dispatchEvent() {} };
import assert from "node:assert/strict";
import { subIndex, indianAqi, avgLast24, parseFeed, rainKey, feedClock, WEATHER_URL, AIR_URL } from "../src/lib/real-feed.ts";
import { answer } from "../src/lib/ask-answer.ts";
import { setLang } from "../src/lib/i18n.ts";

test("CPCB sub-index breakpoints", () => {
  assert.equal(subIndex(0, [[0, 30, 0, 50]] as any), 0);
  assert.equal(indianAqi(30, 0), 50);    // PM2.5 30 = top of Good
  assert.equal(indianAqi(60, 0), 100);   // Satisfactory top
  assert.equal(indianAqi(90, 0), 200);   // Moderate top
  assert.equal(indianAqi(0, 100), 100);  // PM10 100
  assert.equal(indianAqi(0, 250), 200);  // PM10 250
  assert.equal(indianAqi(45, 300), 251); // the worse pollutant wins
  assert.equal(indianAqi(900, 0), 500);  // capped
});

test("24-hour average uses only hours up to now", () => {
  const times = ["2026-12-20T01:00", "2026-12-20T02:00", "2026-12-20T03:00"];
  assert.equal(avgLast24(times, [10, 20, 99], "2026-12-20T02:00"), 15);
  assert.equal(avgLast24(times, [10, null, 30], "2026-12-20T03:00"), 20);
});

const w = { current: { time: "2026-12-21T03:45", temperature_2m: 9.6, relative_humidity_2m: 88, precipitation: 0, weather_code: 45 },
  daily: { precipitation_probability_max: [10], precipitation_sum: [0] } };
const hours = Array.from({ length: 48 }, (_, i) => `2026-12-${String(20 + Math.floor(i / 24)).padStart(2, "0")}T${String(i % 24).padStart(2, "0")}:00`);
const a = { current: { time: "2026-12-21T03:00", pm2_5: 120, pm10: 180 },
  hourly: { time: hours, pm2_5: hours.map(() => 75), pm10: hours.map(() => 150) } };

test("parses the two API answers", () => {
  const f = parseFeed(w, a)!;
  assert.equal(f.tempC, 10);
  assert.equal(f.humidity, 88);
  assert.equal(f.pm25, 75);
  assert.equal(f.aqi, 151); // PM2.5 75 -> 151 (Moderate); PM10 150 -> 134
  assert.equal(feedClock(f.at), "03:45");
  assert.equal(parseFeed({}, a), null);
  assert.equal(parseFeed(w, { hourly: { time: [], pm2_5: [], pm10: [] } }), null);
});

test("rain sentence by chance", () => {
  assert.equal(rainKey(80), "feed.rainLikely");
  assert.equal(rainKey(40), "feed.rainMaybe");
  assert.equal(rainKey(5), "feed.rainNo");
});

test("URLs ask for Kanpur in IST", () => {
  for (const u of [WEATHER_URL, AIR_URL]) { assert.match(u, /latitude=26\.44/); assert.match(u, /Asia%2FKolkata/); }
});

test("answers: real source when the feed is there, demo when not", () => {
  setLang("en");
  const f = parseFeed(w, a)!;
  const air = answer({ kind: "air" }, f);
  assert.match(air.text, /about 151, Moderate/);
  assert.match(air.text, /Open-Meteo, 03:45/);
  assert.doesNotMatch(air.text, /demo/i);
  assert.match(answer({ kind: "rain" }, f).text, /10 degrees\. No rain expected today \(10%\)/);
  assert.match(answer({ kind: "air" }).text, /demo/i);
  assert.match(answer({ kind: "beds" }, f).text, /demo/i); // beds stay demo
  setLang("hi");
  assert.match(answer({ kind: "air" }, f).text, /असली अनुमान/);
});
