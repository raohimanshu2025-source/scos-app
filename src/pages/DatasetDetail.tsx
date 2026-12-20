import { useParams, Navigate, useNavigate } from "react-router-dom";
import { Lock, Unlock, ChevronRight, Building2, Clock } from "lucide-react";
import MobileLayout from "@/components/MobileLayout";
import PageHeader from "@/components/PageHeader";
import { t, pick } from "@/lib/i18n";
import { useLanguage } from "@/hooks/use-language";
import { useRole } from "@/hooks/use-role";
import { datasetById, providerById, needsConsent } from "@/lib/catalogue";
import { domainBg, domainIcon, labelStyle } from "@/lib/visuals";

const cityFocus: Record<string, string> = {
  "hospital-beds": "beds", "power-shutdowns": "power", "water-schedule": "water", "air-quality": "air", "weather-forecast": "rain",
  "road-closures": "roads", "drain-levels": "drains", "bus-positions": "bus", "waste-collection": "waste", "grievances-ward": "grievance",
};

export default function DatasetDetail() {
  useLanguage();
  const navigate = useNavigate();
  const { id } = useParams();
  const official = useRole() === "official";
  const d = id ? datasetById(id) : undefined;
  // Residents may open only public items (BIS DX 5.2 labels).
  if (!d || (!official && d.label !== "public")) return <Navigate to="/data" replace />;
  const Icon = domainIcon[d.domain];
  const consent = needsConsent(d.label);
  const every = d.updatedEveryMin === 0 ? t("common.live") : d.updatedEveryMin >= 1440 ? t("common.everyDay") : t("common.every", { n: d.updatedEveryMin });

  return (
    <MobileLayout>
      <div className="px-5 pt-5">
        <PageHeader title={pick(d.name)} subtitle={pick(providerById(d.provider)!.name)} back={-1} />
        <div className={`relative ${domainBg[d.domain]} rounded-3xl p-5 mb-5 shadow-elevated overflow-hidden`}>
          <div className="absolute top-0 right-0 w-36 h-36 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4" />
          <div className="relative z-10">
            <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center mb-3"><Icon className="h-5 w-5 text-white" aria-hidden /></div>
            <p className="text-white font-black text-lg leading-snug">{pick(d.description)}</p>
            <p className="text-white/90 text-xs font-semibold mt-2 flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden />{every}</p>
          </div>
        </div>

        <section className="bg-card rounded-2xl p-4 shadow-card border border-border/50 mb-5 space-y-3">
          <div>
            <p className="text-[11px] text-muted-foreground font-bold uppercase tracking-wider">{t("data.provider")}</p>
            <p className="text-sm font-bold text-foreground flex items-center gap-1.5 mt-0.5"><Building2 className="h-4 w-4" aria-hidden />{pick(providerById(d.provider)!.name)}</p>
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground font-bold uppercase tracking-wider">{t("data.level")}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-[11px] font-black px-2 py-0.5 rounded-full ${labelStyle[d.label]}`}>{t(`label.${d.label}`)}</span>
              <span className="text-xs text-foreground font-medium">{t(`label.${d.label}.desc`)}</span>
            </div>
            <p className="text-xs text-foreground font-semibold mt-2 flex items-center gap-1.5">
              {consent ? <Lock className="h-4 w-4 text-warning" aria-hidden /> : <Unlock className="h-4 w-4 text-success" aria-hidden />}
              {t(consent ? "data.consentYes" : "data.consentNo")}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground font-bold uppercase tracking-wider">{t("data.type")}</p>
            <p className="text-sm font-bold text-foreground mt-0.5">{t(`rtype.${d.type}`)}</p>
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground font-bold uppercase tracking-wider">{t("data.fields")}</p>
            <ul className="mt-1 space-y-1">
              {d.attributes.map((a) => (
                <li key={a.name} className="text-xs flex justify-between gap-2">
                  <code className="font-bold text-foreground">{a.name}</code>
                  <span className="text-muted-foreground font-medium">{official ? a.core : ""}{a.unit ? `${official ? " · " : ""}${a.unit}` : ""}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground font-bold uppercase tracking-wider">{t("data.api")}</p>
            <code className="block text-xs font-bold text-foreground bg-muted rounded-lg px-2.5 py-2 mt-1 break-all">GET /resource/v1{d.api}</code>
          </div>
        </section>

        {cityFocus[d.id] && (
          <button onClick={() => navigate(`/city?focus=${cityFocus[d.id]}`)} className="w-full min-h-11 mb-6 flex items-center gap-3 bg-card rounded-2xl p-3.5 shadow-card border border-primary/20 text-left">
            <p className="text-sm font-extrabold text-foreground flex-1">{t("data.seeValues")}</p>
            <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden />
          </button>
        )}
      </div>
    </MobileLayout>
  );
}
