import { Info } from "lucide-react";
import MobileLayout from "@/components/MobileLayout";
import PageHeader from "@/components/PageHeader";
import AlertCard from "@/components/AlertCard";
import { t } from "@/lib/i18n";
import { useLanguage } from "@/hooks/use-language";
import { ALERTS } from "@/lib/alerts";

export default function Alerts() {
  useLanguage();
  return (
    <MobileLayout>
      <div className="px-5 pt-5">
        <PageHeader title={t("nav.alerts")} subtitle={t("home.heroResidentSub")} />
        <div className="space-y-2">{ALERTS.map((a, i) => <AlertCard key={a.id} a={a} i={i} />)}</div>
        <p className="text-[11px] text-muted-foreground mt-4 mb-6 flex gap-1.5">
          <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden />
          <span>{t("alerts.note")}</span>
        </p>
      </div>
    </MobileLayout>
  );
}
