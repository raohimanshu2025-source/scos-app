import { useParams, Navigate, useNavigate } from "react-router-dom";
import { MapPin, Database, ChevronRight } from "lucide-react";
import MobileLayout from "@/components/MobileLayout";
import PageHeader from "@/components/PageHeader";
import { SafetyTips, EmergencyNumbers } from "@/components/ResidentHelp";
import { alertBody } from "@/components/AlertCard";
import { t, pick } from "@/lib/i18n";
import { useLanguage } from "@/hooks/use-language";
import { useRole } from "@/hooks/use-role";
import { ALERTS } from "@/lib/alerts";
import { datasetById, providerById } from "@/lib/catalogue";
import { domainBg, domainIcon, alertDomain } from "@/lib/visuals";

export default function AlertDetail() {
  useLanguage();
  const navigate = useNavigate();
  const { id } = useParams();
  const official = useRole() === "official";
  const a = ALERTS.find((x) => x.id === id);
  if (!a) return <Navigate to="/alerts" replace />;
  const ds = datasetById(a.dataset)!;
  const dept = pick(providerById(ds.provider)!.name);
  const d = alertDomain[a.kind];
  const Icon = domainIcon[d];

  return (
    <MobileLayout>
      <div className="px-5 pt-5">
        <PageHeader title={t(`alert.${a.kind}`)} subtitle={t(`alert.${a.level}`)} back="/alerts" />
        <div className={`relative ${domainBg[d]} rounded-3xl p-5 mb-5 shadow-elevated overflow-hidden`}>
          <div className="absolute top-0 right-0 w-36 h-36 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4" />
          <div className="relative z-10 flex items-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0"><Icon className="h-6 w-6 text-white" aria-hidden /></div>
            <div className="min-w-0">
              <p className="text-white font-extrabold text-base leading-snug">{alertBody(a)}</p>
              <p className="text-white/90 text-xs font-semibold mt-2 flex items-center gap-1"><MapPin className="h-3.5 w-3.5" aria-hidden />{t("alert.where")}: {pick(a.area)}</p>
              <p className="text-white/90 text-[11px] font-bold mt-2 uppercase tracking-wider">{t("common.demo")}</p>
            </div>
          </div>
        </div>

        <SafetyTips kind={a.kind} count={a.tips} />

        <button onClick={() => navigate(`/data/${ds.id}`)} className="w-full min-h-11 mb-5 flex items-center gap-3 bg-card rounded-2xl p-3.5 shadow-card border border-primary/20 text-left">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shrink-0"><Database className="h-4 w-4 text-white" aria-hidden /></div>
          <p className="text-xs text-foreground font-semibold flex-1">
            {official ? t("alert.sourceOfficial", { data: pick(ds.name), dept }) : t("alert.source", { data: pick(ds.name), dept })}
          </p>
          <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden />
        </button>

        {!official && <EmergencyNumbers />}
      </div>
    </MobileLayout>
  );
}
