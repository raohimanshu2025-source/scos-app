// Builds the spoken / shown answer for a parsed question, and the screen to open.
// Every city number is DEMO and every such answer says so, except weather and air when a real
// Open-Meteo estimate is available (passed in as `feed`); those answers name the source and time.
import type { Intent } from "./ask.ts";
import { t, pick } from "./i18n.ts";
import { HOSPITALS, POWER_CUTS, WATER_TIMES, AIR, RAIN, ROADS, DRAINS, BUSES, WASTE, GRIEVANCES, bedsFreeTotal, areaById } from "./city-data.ts";
import { DATASETS, providerById } from "./catalogue.ts";
import { type CityNow, feedClock, rainKey } from "./real-feed.ts";
import { aqiLevelKey } from "./aqi.ts";

export type Answer = { text: string; route?: string; understood: boolean };

export function answer(intent: Intent, feed: CityNow | null = null): Answer {
  const demo = t("ask.demoSuffix");
  const city = (focus: string, text: string, extra = ""): Answer => ({ understood: true, route: `/city?focus=${focus}${extra}`, text: `${text} ${demo}` });
  const real = (focus: string, text: string): Answer => ({ understood: true, route: `/city?focus=${focus}`, text: `${text} ${t("ask.realSuffix", { time: feedClock(feed!.at) })}` });
  switch (intent.kind) {
    case "beds": {
      if (intent.hospital) {
        const h = HOSPITALS.find((x) => x.id === intent.hospital)!;
        return city("beds", t("ask.bedsOne", { name: pick(h.name), n: h.bedsFree }), `&h=${h.id}`);
      }
      return city("beds", t("ask.bedsAll", { n: bedsFreeTotal(), h: HOSPITALS.length }));
    }
    case "power": {
      if (intent.area) {
        const a = areaById(intent.area)!;
        const cut = POWER_CUTS.find((c) => c.area === intent.area);
        return city("power", cut
          ? t("ask.powerArea", { area: pick(a.name), from: cut.from, to: cut.to, why: pick(cut.reason) })
          : t("ask.powerAreaNone", { area: pick(a.name) }));
      }
      const list = POWER_CUTS.map((c) => `${pick(areaById(c.area)!.name)} ${c.from}–${c.to}`).join(", ");
      return city("power", t("ask.power", { n: POWER_CUTS.length, list }));
    }
    case "water": return city("water", t("ask.water", { times: pick(WATER_TIMES) }));
    case "air":
      if (feed) return real("air", t("ask.airReal", { aqi: feed.aqi, level: t(aqiLevelKey(feed.aqi)) }));
      return city("air", t("ask.air", { aqi: AIR.aqi, level: pick(AIR.level) }));
    case "rain":
      if (feed) return real("rain", t("ask.rainReal", { temp: feed.tempC, rain: t(rainKey(feed.rainChance), { p: feed.rainChance }) }));
      return city("rain", t("ask.rain", { what: pick(RAIN) }));
    case "roads": return city("roads", t("ask.roads", { n: ROADS.length, list: ROADS.map((r) => `${pick(r.road)} (${pick(r.reason)})`).join(", ") }));
    case "drains": {
      const top = [...DRAINS].sort((a, b) => b.levelPct - a.levelPct)[0];
      return city("drains", t("ask.drains", { name: pick(top.drain), pct: top.levelPct }));
    }
    case "bus": {
      const b = BUSES[0];
      return city("bus", t("ask.bus", { r: b.route, stop: pick(b.stop), m: b.minutes }));
    }
    case "waste": return city("waste", t("ask.waste", { what: pick(WASTE) }));
    case "grievance": return city("grievance", t("ask.grievance", { what: pick(GRIEVANCES[0].category), n: GRIEVANCES[0].count }));
    case "emergency": return { understood: true, route: "/help", text: t("ask.emergency") };
    case "who": {
      const d = DATASETS.find((x) => x.domain === intent.domain)!;
      return { understood: true, route: `/data/${d.id}`, text: t("ask.who", { what: pick(d.name), dept: pick(providerById(d.provider)!.name) }) };
    }
    case "open": {
      const route = intent.screen === "home" ? "/home" : `/${intent.screen}`;
      return { understood: true, route, text: t("ask.opening", { what: t(`screen.${intent.screen}`) }) };
    }
    default:
      return { understood: false, text: t("ask.unknown") };
  }
}
