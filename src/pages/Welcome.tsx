import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Home as HomeIcon, ShieldCheck, ChevronRight, BedDouble, Siren, Mic } from "lucide-react";
import { t } from "@/lib/i18n";
import { useLanguage } from "@/hooks/use-language";
import { setRole, Role } from "@/lib/role";
import LangToggle from "@/components/LangToggle";
import DemoBanner from "@/components/DemoBanner";

export default function Welcome() {
  useLanguage();
  const navigate = useNavigate();
  const enter = (r: Role) => {
    setRole(r);
    navigate("/home", { replace: true });
  };

  const features = [
    { icon: BedDouble, key: "welcome.f1" },
    { icon: Siren, key: "welcome.f2" },
    { icon: Mic, key: "welcome.f3" },
  ];
  const doors = [
    { role: "resident" as Role, icon: HomeIcon, title: "welcome.resident", hint: "welcome.residentHint", bg: "gradient-primary", shadow: "shadow-glow" },
    { role: "official" as Role, icon: ShieldCheck, title: "welcome.official", hint: "welcome.officialHint", bg: "gradient-cool", shadow: "" },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col max-w-md mx-auto">
      <DemoBanner />
      <div className="relative gradient-hero animated-gradient rounded-b-[2.5rem] px-6 pt-6 pb-10 overflow-hidden shadow-elevated">
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4 animate-spin-slow" />
        <div className="absolute bottom-0 left-0 w-36 h-36 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/4" />
        <div className="relative z-10 flex justify-end">
          <LangToggle variant="glass" />
        </div>
        <motion.div className="relative z-10 mt-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center mb-4 animate-float">
            <img src="/favicon.svg" alt="" className="w-11 h-11 rounded-xl" />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight">{t("app.name")}</h1>
          <p className="text-white text-lg font-extrabold mt-2">{t("app.tagline")}</p>
          <ul className="mt-4 space-y-2">
            {features.map((f) => (
              <li key={f.key} className="flex items-center gap-2.5 text-white/90 text-sm font-semibold">
                <span className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                  <f.icon className="h-4 w-4 text-white" aria-hidden />
                </span>
                {t(f.key)}
              </li>
            ))}
          </ul>
        </motion.div>
      </div>

      <div className="px-5 pt-6 pb-8 flex-1">
        <h2 className="font-black text-foreground mb-3">{t("welcome.who")}</h2>
        <div className="space-y-3">
          {doors.map((d, i) => (
            <motion.button
              key={d.role}
              onClick={() => enter(d.role)}
              className="w-full min-h-11 flex items-center gap-3 bg-card rounded-2xl p-4 shadow-card border border-primary/20 text-left"
              whileTap={{ scale: 0.97 }}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.08 }}
            >
              <div className={`w-12 h-12 rounded-xl ${d.bg} ${d.shadow} flex items-center justify-center shrink-0`}>
                <d.icon className="h-6 w-6 text-white" aria-hidden />
              </div>
              <div className="min-w-0">
                <p className="text-base font-extrabold text-foreground">{t(d.title)}</p>
                <p className="text-xs text-muted-foreground font-medium">{t(d.hint)}</p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground ml-auto shrink-0" aria-hidden />
            </motion.button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-6 leading-relaxed">{t("welcome.note")}</p>
      </div>
    </div>
  );
}
