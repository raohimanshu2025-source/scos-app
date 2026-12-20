import { useNavigate } from "react-router-dom";
import { Info } from "lucide-react";
import { t, pick } from "@/lib/i18n";
import { domainBg, domainIcon } from "@/lib/visuals";
import type { Domain } from "@/lib/catalogue";
import { useCityNow } from "@/hooks/use-city-now";
import { type CityNow, rainKey } from "@/lib/real-feed";
import { aqiLevelKey } from "@/lib/aqi";
import { HOSPITALS, POWER_CUTS, WATER_TIMES, AIR, RAIN, ROADS, DRAINS, BUSES, GRIEVANCES, bedsFreeTotal } from "@/lib/city-data";

/** The ten basic city facts, highest priority first. Values are DEMO, except weather and air when
 *  a real Open-Meteo estimate (`feed`) is available: those tiles carry `real: true`. */
export function cityTiles(feed: CityNow | null = null): { id: string; domain: Domain; label: string; value: string; real?: boolean }[] {
  const topDrain = Math.max(...DRAINS.map((d) => d.levelPct));
  return [
    { id: "beds", domain: "health", label: t("city.beds"), value: t("city.bedsValue", { n: bedsFreeTotal() }) },
    { id: "power", domain: "power", label: t("city.power"), value: POWER_CUTS.length ? t("city.powerValue", { n: POWER_CUTS.length }) : t("city.noCuts") },
    { id: "water", domain: "water", label: t("city.water"), value: pick(WATER_TIMES) },
    feed
      ? { id: "air", domain: "air", label: t("city.air"), value: `${t("feed.aqiValue", { aqi: feed.aqi })}, ${t(aqiLevelKey(feed.aqi))}`, real: true }
      : { id: "air", domain: "air", label: t("city.air"), value: `${t("city.airValue", { aqi: AIR.aqi })}, ${pick(AIR.level)}` },
    feed
      ? { id: "rain", domain: "weather", label: t("city.rain"), value: `${feed.tempC}°C · ${t(rainKey(feed.rainChance), { p: feed.rainChance })}`, real: true }
      : { id: "rain", domain: "weather", label: t("city.rain"), value: pick(RAIN) },
    { id: "roads", domain: "roads", label: t("city.roads"), value: t("city.roadsValue", { n: ROADS.length }) },
    { id: "drains", domain: "flood", label: t("city.drains"), value: t("city.drainsValue", { pct: topDrain }) },
    { id: "bus", domain: "transit", label: t("city.bus"), value: t("city.busValue", { r: BUSES[0].route, m: BUSES[0].minutes }) },
    { id: "waste", domain: "waste", label: t("city.waste"), value: t("city.wasteValue") },
    { id: "grievance", domain: "grievance", label: t("city.grievance"), value: pick(GRIEVANCES[0].category) },
  ];
}
export const HOSPITAL_COUNT = HOSPITALS.length;

export default function KnowCity() {
  const navigate = useNavigate();
  const feed = useCityNow();
  return (
    <section className="mb-5" aria-labelledby="city-title">
      <div className="flex items-center gap-2 mb-3">
        <h2 id="city-title" className="font-black text-foreground">{t("city.title")}</h2>
        <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-accent/25 text-foreground">{t("common.demo")}</span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {cityTiles(feed).map((c) => {
          const Icon = domainIcon[c.domain];
          return (
            <button key={c.id} onClick={() => navigate(`/city?focus=${c.id}`)}
              className="text-left bg-card rounded-2xl p-3.5 shadow-card border border-border/50 relative active:scale-[0.98] transition-transform">
              <div className={`w-9 h-9 rounded-xl ${domainBg[c.domain]} flex items-center justify-center mb-2`}>
                <Icon className="h-4 w-4 text-white" aria-hidden />
              </div>
              {c.real && <span className="absolute top-3 right-3 text-[11px] font-black px-2 py-0.5 rounded-full bg-success/15 border border-success/60 text-foreground">{t("feed.tileReal")}</span>}
              <p className="text-[11px] text-muted-foreground font-bold leading-tight">{c.label}</p>
              <p className="text-sm font-black text-foreground leading-tight mt-0.5">{c.value}</p>
            </button>
          );
        })}
      </div>
      <p className="text-[11px] text-muted-foreground mt-2 flex gap-1.5">
        <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden />
        <span>{t(feed ? "city.noteReal" : "city.note")}</span>
      </p>
    </section>
  );
}
