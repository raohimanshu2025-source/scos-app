import { Info, ShieldCheck } from "lucide-react";
import MobileLayout from "@/components/MobileLayout";
import PageHeader from "@/components/PageHeader";
import { EmergencyNumbers, WhereToComplain } from "@/components/ResidentHelp";
import { t } from "@/lib/i18n";
import { useLanguage } from "@/hooks/use-language";

export default function Help() {
  useLanguage();
  return (
    <MobileLayout>
      <div className="px-5 pt-5">
        <PageHeader title={t("help.title")} />
        <EmergencyNumbers />
        <WhereToComplain />
        <section className="bg-card rounded-2xl p-4 shadow-card border border-border/50 mb-4">
          <h2 className="font-black text-foreground flex items-center gap-2 mb-1"><Info className="h-4 w-4" aria-hidden />{t("help.about")}</h2>
          <p className="text-sm text-foreground font-medium leading-relaxed">{t("help.aboutBody")}</p>
        </section>
        <section className="bg-card rounded-2xl p-4 shadow-card border border-border/50 mb-6">
          <h2 className="font-black text-foreground flex items-center gap-2 mb-1"><ShieldCheck className="h-4 w-4" aria-hidden />{t("help.privacy")}</h2>
          <p className="text-sm text-foreground font-medium leading-relaxed">{t("help.privacyBody")}</p>
        </section>
      </div>
    </MobileLayout>
  );
}
