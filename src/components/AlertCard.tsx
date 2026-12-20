import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronRight, MapPin } from "lucide-react";
import { t, pick } from "@/lib/i18n";
import type { CityAlert } from "@/lib/alerts";
import { domainBg, domainIcon, alertDomain } from "@/lib/visuals";
import { DRAINS } from "@/lib/city-data";

export function alertBody(a: CityAlert): string {
  if (a.kind === "flood") return t("alert.body.flood", { pct: Math.max(...DRAINS.map((d) => d.levelPct)) });
  return t(`alert.body.${a.kind}`);
}

export default function AlertCard({ a, i = 0 }: { a: CityAlert; i?: number }) {
  const navigate = useNavigate();
  const d = alertDomain[a.kind];
  const Icon = domainIcon[d];
  return (
    <motion.button
      onClick={() => navigate(`/alerts/${a.id}`)}
      className="w-full text-left bg-card rounded-2xl p-3.5 shadow-card border border-border/50 flex items-center gap-3"
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 * i }}
    >
      <div className={`w-11 h-11 rounded-xl ${domainBg[d]} flex items-center justify-center shrink-0`}>
        <Icon className="h-5 w-5 text-white" aria-hidden />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-sm font-extrabold text-foreground">{t(`alert.${a.kind}`)}</p>
          <span className={`text-[11px] font-black px-2 py-0.5 rounded-full ${a.level === "high" ? "bg-destructive/15 text-foreground border border-destructive/60" : "bg-warning/15 text-foreground border border-warning/60"}`}>{t(`alert.${a.level}`)}</span>
        </div>
        <p className="text-[11px] text-muted-foreground font-semibold flex items-center gap-1 mt-0.5"><MapPin className="h-3 w-3 shrink-0" aria-hidden />{pick(a.area)}</p>
        <p className="text-xs text-foreground font-medium mt-0.5 line-clamp-2">{alertBody(a)}</p>
      </div>
      <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden />
    </motion.button>
  );
}
