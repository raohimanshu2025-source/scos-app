import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, ChevronRight } from "lucide-react";
import MobileLayout from "@/components/MobileLayout";
import PageHeader from "@/components/PageHeader";
import { t, pick } from "@/lib/i18n";
import { useLanguage } from "@/hooks/use-language";
import { useRole } from "@/hooks/use-role";
import { DATASETS, PROVIDERS, LABELS, Label, providerById } from "@/lib/catalogue";
import { searchDatasets } from "@/lib/data-filter";
import { domainBg, domainIcon, labelStyle } from "@/lib/visuals";

export default function Data() {
  useLanguage();
  const navigate = useNavigate();
  const official = useRole() === "official";
  const [params] = useSearchParams();
  const [q, setQ] = useState("");
  const initial = params.get("label") as Label | null;
  const [label, setLabel] = useState<Label | null>(official && initial && LABELS.includes(initial) ? initial : null);
  // Residents see open (public) data only; officials see the whole catalogue.
  const base = official ? DATASETS : DATASETS.filter((d) => d.label === "public");
  const list = useMemo(() => searchDatasets(base, PROVIDERS, q, label), [base, q, label]);

  return (
    <MobileLayout>
      <div className="px-5 pt-5">
        <PageHeader
          title={t(official ? "data.titleOfficial" : "data.titleResident")}
          subtitle={official ? t("data.subOfficial", { n: DATASETS.length, p: PROVIDERS.length }) : t("data.subResident")}
        />
        <label className="relative block mb-3">
          <span className="sr-only">{t("data.search")}</span>
          <Search className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("data.search")}
            className="w-full h-12 pl-10 pr-4 rounded-2xl bg-card border border-border shadow-card text-sm font-semibold text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40" />
        </label>

        {official && (
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-3 -mx-5 px-5">
            {[null, ...LABELS].map((l) => (
              <button key={l ?? "all"} onClick={() => setLabel(l)} aria-pressed={label === l}
                className={`min-h-11 px-4 rounded-xl text-xs font-extrabold whitespace-nowrap ${label === l ? "gradient-primary text-primary-foreground shadow-glow" : "bg-muted text-foreground"}`}>
                {l ? t(`label.${l}`) : t("data.all")} · {l ? DATASETS.filter((d) => d.label === l).length : DATASETS.length}
              </button>
            ))}
          </div>
        )}

        <p className="text-[11px] text-muted-foreground font-medium mb-2" aria-live="polite">{t("data.showing", { n: list.length })}</p>
        <div className="space-y-2 mb-6">
          {list.length === 0 && (
            <div className="bg-card rounded-2xl p-8 text-center border border-border/50 shadow-card">
              <p className="text-4xl mb-3" aria-hidden>🔍</p>
              <p className="text-muted-foreground text-sm font-semibold">{t("data.none")}</p>
            </div>
          )}
          {list.map((d, i) => {
            const Icon = domainIcon[d.domain];
            return (
              <motion.button key={d.id} onClick={() => navigate(`/data/${d.id}`)}
                className="w-full text-left flex items-center gap-3 bg-card rounded-2xl p-3.5 shadow-card border border-border/50"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 10) * 0.03 }}>
                <div className={`w-11 h-11 rounded-xl ${domainBg[d.domain]} flex items-center justify-center shrink-0`}><Icon className="h-5 w-5 text-white" aria-hidden /></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-foreground">{pick(d.name)}</p>
                  <p className="text-[11px] text-muted-foreground font-medium truncate">{pick(providerById(d.provider)!.name)}</p>
                </div>
                {official && <span className={`text-[11px] font-black px-2 py-0.5 rounded-full shrink-0 ${labelStyle[d.label]}`}>{t(`label.${d.label}`)}</span>}
                <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden />
              </motion.button>
            );
          })}
        </div>
      </div>
    </MobileLayout>
  );
}
