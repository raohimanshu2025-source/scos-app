import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Info, ShieldCheck, BookOpen, Download, Award } from "lucide-react";
import { canInstall, install } from "@/lib/install";
import MobileLayout from "@/components/MobileLayout";
import PageHeader from "@/components/PageHeader";
import { EmergencyNumbers, WhereToComplain } from "@/components/ResidentHelp";
import { t } from "@/lib/i18n";
import { useLanguage } from "@/hooks/use-language";

export default function Help() {
  useLanguage();
  const navigate = useNavigate();
  const [installable, setInstallable] = useState(canInstall());
  useEffect(() => {
    const on = () => setInstallable(canInstall());
    window.addEventListener("installchange", on);
    return () => window.removeEventListener("installchange", on);
  }, []);
  return (
    <MobileLayout>
      <div className="px-5 pt-5">
        <PageHeader title={t("help.title")} />
        <div className="flex gap-2 mb-4 flex-wrap">
          <button onClick={() => navigate("/home?guide=1")} className="min-h-11 px-4 rounded-xl bg-card border border-border shadow-card text-sm font-extrabold text-foreground flex items-center gap-2">
            <BookOpen className="h-4 w-4" aria-hidden />{t("help.guideAgain")}
          </button>
          {installable && (
            <button onClick={() => install()} className="min-h-11 px-4 rounded-xl gradient-primary text-primary-foreground text-sm font-extrabold flex items-center gap-2">
              <Download className="h-4 w-4" aria-hidden />{t("help.install")}
            </button>
          )}
        </div>
        <EmergencyNumbers />
        <WhereToComplain />
        <section className="bg-card rounded-2xl p-4 shadow-card border border-border/50 mb-4">
          <h2 className="font-black text-foreground flex items-center gap-2 mb-1"><Info className="h-4 w-4" aria-hidden />{t("help.about")}</h2>
          <p className="text-sm text-foreground font-medium leading-relaxed">{t("help.aboutBody")}</p>
        </section>
        <section className="bg-card rounded-2xl p-4 shadow-card border border-border/50 mb-4">
          <h2 className="font-black text-foreground flex items-center gap-2 mb-1"><ShieldCheck className="h-4 w-4" aria-hidden />{t("help.privacy")}</h2>
          <p className="text-sm text-foreground font-medium leading-relaxed">{t("help.privacyBody")}</p>
        </section>
        <section className="bg-card rounded-2xl p-4 shadow-card border border-border/50 mb-6">
          <h2 className="font-black text-foreground flex items-center gap-2 mb-1"><Award className="h-4 w-4" aria-hidden />{t("help.credits")}</h2>
          <ul className="text-sm text-foreground font-medium leading-relaxed list-disc pl-5 space-y-1">
            <li>{t("help.credit.weather")} <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="text-link font-bold underline">open-meteo.com</a></li>
            <li>{t("help.credit.lifelines")}</li>
            <li>{t("help.credit.docs")}</li>
          </ul>
        </section>
      </div>
    </MobileLayout>
  );
}
