import { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Info, ChevronRight } from "lucide-react";
import MobileLayout from "@/components/MobileLayout";
import PageHeader from "@/components/PageHeader";
import { cityTiles } from "@/components/KnowCity";
import { t, pick } from "@/lib/i18n";
import { useLanguage } from "@/hooks/use-language";
import { useRole } from "@/hooks/use-role";
import { useCityNow } from "@/hooks/use-city-now";
import { type CityNow, feedClock, rainKey } from "@/lib/real-feed";
import { domainBg, domainIcon, aqiBand } from "@/lib/visuals";
import { DATASETS, providerById } from "@/lib/catalogue";
import { HOSPITALS, POWER_CUTS, WATER_TIMES, AIR, AQI_BY_AREA, RAIN, ROADS, DRAINS, DRAIN_ALERT_PCT, BUSES, WASTE, GRIEVANCES, areaById } from "@/lib/city-data";

const tileDataset: Record<string, string> = {
  beds: "hospital-beds", power: "power-shutdowns", water: "water-schedule", air: "air-quality", rain: "weather-forecast",
  roads: "road-closures", drains: "drain-levels", bus: "bus-positions", waste: "waste-collection", grievance: "grievances-ward",
};

function Row({ left, right, strong = false }: { left: string; right: string; strong?: boolean }) {
  return (
    <li className="flex items-center justify-between gap-3 py-2 border-b border-border/50 last:border-0">
      <span className="text-sm text-foreground font-semibold">{left}</span>
      <span className={`text-sm text-right ${strong ? "font-black text-foreground" : "font-semibold text-muted-foreground"}`}>{right}</span>
    </li>
  );
}

function details(id: string, hospital: string | null, feed: CityNow | null) {
  switch (id) {
    case "beds": return HOSPITALS.map((h) => <Row key={h.id} strong left={`${pick(h.name)}${h.id === hospital ? " ★" : ""}`} right={t("city.hospitalLine", { free: h.bedsFree, total: h.bedsTotal })} />);
    case "power": return POWER_CUTS.length ? POWER_CUTS.map((c) => <Row key={c.area} left={pick(areaById(c.area)!.name)} right={t("city.cutLine", { from: c.from, to: c.to, why: pick(c.reason) })} />) : <Row left={t("city.noCuts")} right="" />;
    case "water": return <Row left={t("city.water")} right={pick(WATER_TIMES)} strong />;
    case "air": if (feed) return [
      <Row key="all" strong left="Kanpur" right={`${t("feed.aqiValue", { aqi: feed.aqi })}, ${t(aqiBand(feed.aqi))}`} />,
      <Row key="pm" left={t("feed.pm")} right={t("feed.pmLine", { pm25: feed.pm25, pm10: feed.pm10 })} />,
      <li key="h" className="pt-3 pb-1 text-[11px] font-black text-muted-foreground">{t("feed.areaDemo")}</li>,
      ...AQI_BY_AREA.map((a) => <Row key={a.area} left={pick(areaById(a.area)!.name)} right={`${a.aqi}, ${t(aqiBand(a.aqi))}`} />)];
      return [<Row key="all" strong left="Kanpur" right={`${AIR.aqi}, ${pick(AIR.level)}`} />, ...AQI_BY_AREA.map((a) => <Row key={a.area} left={pick(areaById(a.area)!.name)} right={`${a.aqi}, ${t(aqiBand(a.aqi))}`} />)];
    case "rain": if (feed) return [
      <Row key="now" strong left={t("city.rain")} right={t("feed.weatherLine", { temp: feed.tempC, hum: feed.humidity })} />,
      <Row key="rain" left={t("feed.rainToday")} right={`${t(rainKey(feed.rainChance), { p: feed.rainChance })}, ${feed.rainMm} mm`} />];
      return <Row left={t("city.rain")} right={pick(RAIN)} strong />;
    case "roads": return ROADS.map((r, i) => <Row key={i} left={pick(r.road)} right={pick(r.reason)} />);
    case "drains": return DRAINS.map((d, i) => <Row key={i} left={pick(d.drain)} right={`${d.levelPct}%${d.levelPct >= DRAIN_ALERT_PCT ? " ⚠" : ""}`} strong={d.levelPct >= DRAIN_ALERT_PCT} />);
    case "bus": return BUSES.map((b) => <Row key={b.route} left={t("city.busLine", { r: b.route, stop: pick(b.stop) })} right={t("city.mins", { m: b.minutes })} strong />);
    case "waste": return <Row left={t("city.waste")} right={pick(WASTE)} />;
    case "grievance": return GRIEVANCES.map((g, i) => <Row key={i} left={pick(g.category)} right={t("city.complaints", { n: g.count })} />);
    default: return null;
  }
}

export default function City() {
  useLanguage();
  const navigate = useNavigate();
  const official = useRole() === "official";
  const [params] = useSearchParams();
  const focus = params.get("focus");
  const hospital = params.get("h");
  const feed = useCityNow();
  useEffect(() => {
    if (focus) document.getElementById(`c-${focus}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [focus]);

  return (
    <MobileLayout>
      <div className="px-5 pt-5">
        <PageHeader title={t("city.title")} subtitle={t("common.demo")} />
        <p className="text-[11px] text-muted-foreground mb-4 flex gap-1.5">
          <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden /><span>{t(feed ? "city.noteReal" : "city.note")}</span>
        </p>
        <div className="space-y-4 mb-6">
          {cityTiles(feed).map((c) => {
            const Icon = domainIcon[c.domain];
            const ds = DATASETS.find((d) => d.id === tileDataset[c.id])!;
            return (
              <section key={c.id} id={`c-${c.id}`} className={`scroll-mt-4 bg-card rounded-2xl p-4 shadow-card border ${focus === c.id ? "border-primary ring-2 ring-primary/30" : "border-border/50"}`}>
                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-10 h-10 rounded-xl ${domainBg[c.domain]} flex items-center justify-center shrink-0`}><Icon className="h-5 w-5 text-white" aria-hidden /></div>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-black text-foreground leading-tight">{c.label}</h2>
                    <p className="text-[11px] text-muted-foreground font-semibold">{t("common.from", { dept: c.real ? t("feed.provider") : pick(providerById(ds.provider)!.name) })}</p>
                  </div>
                  {c.real
                    ? <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-success/15 border border-success/60 text-foreground">{t("feed.real")}</span>
                    : <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-accent/25 text-foreground">{t("common.demo")}</span>}
                </div>
                <ul>{details(c.id, hospital, feed)}</ul>
                {c.real && feed && (
                  <p className="text-[11px] text-muted-foreground mt-2">
                    {t("feed.source", { time: feedClock(feed.at) })}{c.id === "air" ? ` ${t("feed.airNote")}` : ""}
                  </p>
                )}
                {(official || ds.label === "public") && (
                  <button onClick={() => navigate(`/data/${ds.id}`)} className="mt-2 min-h-11 text-xs text-link font-bold flex items-center gap-0.5">
                    {pick(ds.name)} <ChevronRight className="h-3.5 w-3.5" aria-hidden />
                  </button>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </MobileLayout>
  );
}
