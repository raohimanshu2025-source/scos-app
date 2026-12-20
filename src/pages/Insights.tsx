import { motion } from "framer-motion";
import { Info } from "lucide-react";
import MobileLayout from "@/components/MobileLayout";
import PageHeader from "@/components/PageHeader";
import { t, pick } from "@/lib/i18n";
import { useLanguage } from "@/hooks/use-language";
import { AQI_BY_AREA, GRIEVANCES, DRAINS, DRAIN_ALERT_PCT, areaById } from "@/lib/city-data";
import { DATASETS, LABELS } from "@/lib/catalogue";
import { aqiBand } from "@/lib/visuals";

/** Simple labelled bar list: value text always shown, so colour is never the only signal. */
function Bars({ title, rows, max, unit = "", warnAt }: { title: string; rows: { label: string; value: number; note?: string }[]; max: number; unit?: string; warnAt?: number }) {
  return (
    <section className="bg-card rounded-2xl p-4 shadow-card border border-border/50 mb-4">
      <h2 className="font-black text-foreground mb-3">{title}</h2>
      <ul className="space-y-3">
        {rows.map((r) => (
          <li key={r.label}>
            <div className="flex justify-between text-xs mb-1 gap-2">
              <span className="font-semibold text-foreground">{r.label}</span>
              <span className="font-black text-foreground shrink-0">{r.value}{unit}{r.note ? ` · ${r.note}` : ""}</span>
            </div>
            <div className="h-2.5 rounded-full bg-muted overflow-hidden" aria-hidden>
              <motion.div className={`h-full rounded-full ${warnAt !== undefined && r.value >= warnAt ? "gradient-warm" : "gradient-primary"}`}
                initial={{ width: 0 }} animate={{ width: `${Math.min(100, (100 * r.value) / max)}%` }} transition={{ duration: 0.7 }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Insights() {
  useLanguage();
  return (
    <MobileLayout>
      <div className="px-5 pt-5">
        <PageHeader title={t("ins.title")} subtitle={t("ins.sub")} />
        <Bars title={t("ins.aqi")} max={300} warnAt={201}
          rows={[...AQI_BY_AREA].sort((a, b) => b.aqi - a.aqi).map((a) => ({ label: pick(areaById(a.area)!.name), value: a.aqi, note: t(aqiBand(a.aqi)) }))} />
        <Bars title={t("ins.drains")} max={100} unit="%" warnAt={DRAIN_ALERT_PCT}
          rows={DRAINS.map((d) => ({ label: pick(d.drain), value: d.levelPct }))} />
        <Bars title={t("ins.grievances")} max={Math.max(...GRIEVANCES.map((g) => g.count))}
          rows={GRIEVANCES.map((g) => ({ label: pick(g.category), value: g.count }))} />
        <Bars title={t("ins.labels")} max={DATASETS.length}
          rows={LABELS.map((l) => ({ label: t(`label.${l}`), value: DATASETS.filter((d) => d.label === l).length }))} />
        <p className="text-[11px] text-muted-foreground mb-6 flex gap-1.5">
          <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden /><span>{t("ins.note")}</span>
        </p>
      </div>
    </MobileLayout>
  );
}
