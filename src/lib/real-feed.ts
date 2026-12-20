// Real weather and air quality for Kanpur from Open-Meteo (free, no key, CC BY 4.0; non-commercial use).
// Weather: Open-Meteo forecast API. Air: Open-Meteo air-quality API (CAMS global model, ~45 km grid).
// These are MODEL ESTIMATES for the city, not CPCB station readings and not an official AQI.
// The Indian AQI here is approximate: CPCB breakpoints on the 24-hour average of PM2.5 and PM10 only.
// Everything else in the app stays demo. If the fetch fails, the app shows the demo values, marked demo.

export const KANPUR = { lat: 26.4499, lon: 80.3319 };
const TZ = "Asia%2FKolkata";
export const WEATHER_URL = `https://api.open-meteo.com/v1/forecast?latitude=${KANPUR.lat}&longitude=${KANPUR.lon}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code&daily=precipitation_probability_max,precipitation_sum&forecast_days=1&timezone=${TZ}`;
export const AIR_URL = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${KANPUR.lat}&longitude=${KANPUR.lon}&current=pm2_5,pm10&hourly=pm2_5,pm10&past_days=1&forecast_days=1&timezone=${TZ}`;

export type CityNow = {
  at: string;          // time of the readings, IST "YYYY-MM-DDTHH:MM"
  tempC: number; humidity: number; rainChance: number; rainMm: number;
  pm25: number; pm10: number; aqi: number;
};

type Bp = [number, number, number, number]; // conc low, conc high, index low, index high
// CPCB National AQI breakpoints (24-hour average, µg/m³). The top band has no upper limit in CPCB's table;
// it is capped here at 500.
const PM25: Bp[] = [[0, 30, 0, 50], [30, 60, 51, 100], [60, 90, 101, 200], [90, 120, 201, 300], [120, 250, 301, 400], [250, 500, 401, 500]];
const PM10: Bp[] = [[0, 50, 0, 50], [50, 100, 51, 100], [100, 250, 101, 200], [250, 350, 201, 300], [350, 430, 301, 400], [430, 800, 401, 500]];

export function subIndex(c: number, bps: Bp[]): number {
  if (!(c >= 0)) return NaN;
  for (const [cl, ch, il, ih] of bps) if (c <= ch) return Math.round(il + ((ih - il) * (c - cl)) / (ch - cl));
  return 500;
}
export function indianAqi(pm25: number, pm10: number): number {
  return Math.max(subIndex(pm25, PM25), subIndex(pm10, PM10));
}

/** Mean of the last 24 hourly values up to (and including) `now`. */
export function avgLast24(times: string[], vals: (number | null)[], now: string): number {
  const xs: number[] = [];
  for (let i = 0; i < times.length; i++) if (times[i] <= now && typeof vals[i] === "number") xs.push(vals[i] as number);
  const last = xs.slice(-24);
  return last.length ? last.reduce((s, v) => s + v, 0) / last.length : NaN;
}

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : NaN);

/** Turns the two API answers into one checked record, or null if anything is missing. */
export function parseFeed(w: any, a: any): CityNow | null {
  try {
    const at = String(w?.current?.time ?? "");
    const pmNow = String(a?.current?.time ?? at);
    const pm25 = avgLast24(a.hourly.time, a.hourly.pm2_5, pmNow);
    const pm10 = avgLast24(a.hourly.time, a.hourly.pm10, pmNow);
    const out: CityNow = {
      at,
      tempC: Math.round(num(w.current.temperature_2m)),
      humidity: Math.round(num(w.current.relative_humidity_2m)),
      rainChance: Math.round(num(w.daily?.precipitation_probability_max?.[0] ?? 0)),
      rainMm: Math.round(num(w.daily?.precipitation_sum?.[0] ?? 0) * 10) / 10,
      pm25: Math.round(pm25), pm10: Math.round(pm10),
      aqi: indianAqi(pm25, pm10),
    };
    if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(at)) return null;
    for (const v of Object.values(out)) if (typeof v === "number" && !Number.isFinite(v)) return null;
    return out;
  } catch { return null; }
}

/** "HH:MM" (IST) of a feed time. */
export const feedClock = (at: string) => at.slice(11, 16);

/** Which rain sentence to use. */
export function rainKey(chance: number): "feed.rainLikely" | "feed.rainMaybe" | "feed.rainNo" {
  return chance >= 60 ? "feed.rainLikely" : chance >= 30 ? "feed.rainMaybe" : "feed.rainNo";
}

// ---- cache: fresh 30 min; an older copy (up to 6 h) is still shown, with its time ----
const KEY = "mykanpur_feed_v1";
const FRESH_MS = 30 * 60 * 1000;
const KEEP_MS = 6 * 60 * 60 * 1000;
type Saved = { savedAt: number; data: CityNow };

function readSaved(): Saved | null {
  try {
    if (typeof localStorage === "undefined") return null;
    const s = JSON.parse(localStorage.getItem(KEY) || "null") as Saved | null;
    if (s && typeof s.savedAt === "number" && s.data && typeof s.data.aqi === "number") return s;
  } catch { /* ignore */ }
  return null;
}

/** The last good feed if it is less than 6 hours old, else null (= show demo). */
export function currentFeed(nowMs = Date.now()): CityNow | null {
  const s = readSaved();
  return s && nowMs - s.savedAt < KEEP_MS ? s.data : null;
}

let inFlight: Promise<CityNow | null> | null = null;

/** Fetches both APIs (unless the saved copy is fresh) and saves the result. Never throws. */
export function refreshFeed(fetchFn: typeof fetch = fetch): Promise<CityNow | null> {
  const s = readSaved();
  if (s && Date.now() - s.savedAt < FRESH_MS) return Promise.resolve(s.data);
  if (inFlight) return inFlight;
  inFlight = (async () => {
    try {
      const [w, a] = await Promise.all([WEATHER_URL, AIR_URL].map(async (u) => {
        const r = await fetchFn(u, { cache: "no-store" });
        if (!r.ok) throw new Error(String(r.status));
        return r.json();
      }));
      const data = parseFeed(w, a);
      if (data) {
        try { localStorage.setItem(KEY, JSON.stringify({ savedAt: Date.now(), data })); } catch { /* ignore */ }
        window.dispatchEvent(new Event("feedchange"));
      }
      return data ?? currentFeed();
    } catch {
      return currentFeed();
    } finally { inFlight = null; }
  })();
  return inFlight;
}
