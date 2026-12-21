import { ReactNode, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, Siren, Building2, Database, LifeBuoy, KeyRound, BarChart3, Mic, Volume2, X, WifiOff } from "lucide-react";
import { useRole } from "@/hooks/use-role";
import { speak, stopSpeaking } from "@/lib/speech";
import { t } from "@/lib/i18n";
import { useLanguage } from "@/hooks/use-language";
import DemoBanner from "@/components/DemoBanner";
import { useOnline } from "@/hooks/use-online";

const residentNav = [
  { path: "/home", icon: Home, labelKey: "nav.home" },
  { path: "/alerts", icon: Siren, labelKey: "nav.alerts" },
  { path: "/city", icon: Building2, labelKey: "nav.city" },
  { path: "/data", icon: Database, labelKey: "nav.data" },
  { path: "/help", icon: LifeBuoy, labelKey: "nav.help" },
];
const officialNav = [
  { path: "/home", icon: Home, labelKey: "nav.home" },
  { path: "/alerts", icon: Siren, labelKey: "nav.alerts" },
  { path: "/data", icon: Database, labelKey: "nav.catalogue" },
  { path: "/access", icon: KeyRound, labelKey: "nav.access" },
  { path: "/insights", icon: BarChart3, labelKey: "nav.insights" },
];

/** Phone-style shell with the floating bottom menu (same look as RozanaPay). */
export default function MobileLayout({ children, hideMic = false }: { children: ReactNode; hideMic?: boolean }) {
  useLanguage(); // re-render on language change
  const location = useLocation();
  const navigate = useNavigate();
  const navItems = useRole() === "official" ? officialNav : residentNav;
  const online = useOnline();
  // Answer from "Ask" that opened this screen: shown on top until closed.
  const [answer, setAnswer] = useState<string | null>(null);
  useEffect(() => {
    const st = location.state as { answer?: string } | null;
    setAnswer(st?.answer ?? null);
  }, [location.key, location.state]);

  return (
    <div className="min-h-screen bg-background flex flex-col max-w-md mx-auto relative">
      <DemoBanner />
      {!online && (
        <div role="status" className="bg-muted text-foreground text-xs font-bold px-4 py-2 flex items-center gap-2 border-b border-border">
          <WifiOff className="h-4 w-4 shrink-0" aria-hidden />{t("offline.banner")}
        </div>
      )}
      {answer && (
        <div className="mx-5 mt-3 bg-card rounded-2xl p-3.5 shadow-elevated border border-primary/40 flex gap-3" role="status" aria-live="polite">
          <div className="w-9 h-9 rounded-xl gradient-hero flex items-center justify-center shrink-0"><Volume2 className="h-4 w-4 text-white" aria-hidden /></div>
          <p className="flex-1 text-sm font-bold text-foreground">{answer}</p>
          <div className="flex flex-col gap-1 shrink-0">
            <button onClick={() => { stopSpeaking(); setAnswer(null); }} aria-label={t("common.close")} className="w-11 h-11 rounded-xl bg-muted flex items-center justify-center"><X className="h-4 w-4" /></button>
            <button onClick={() => speak(answer)} aria-label={t("ask.hearAgain")} className="w-11 h-11 rounded-xl bg-muted flex items-center justify-center"><Volume2 className="h-4 w-4" /></button>
          </div>
        </div>
      )}
      <motion.main
        className="flex-1 overflow-y-auto pb-40"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
      >
        {children}
      </motion.main>

      {!hideMic && (
        <div className="fixed bottom-24 left-0 right-0 z-50 pointer-events-none">
          <div className="max-w-md mx-auto px-4 flex justify-end">
            <motion.button
              onClick={() => navigate("/ask?mic=1")}
              aria-label={t("ask.cta")}
              whileTap={{ scale: 0.9 }}
              className="pointer-events-auto w-14 h-14 rounded-full gradient-hero shadow-glow flex items-center justify-center"
            >
              <Mic className="h-6 w-6 text-white" />
            </motion.button>
          </div>
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 px-3 pb-2 z-50 safe-bottom">
        <nav aria-label="Main" className="max-w-md mx-auto bg-card/98 backdrop-blur-2xl rounded-2xl shadow-elevated border border-border/40 px-1 py-1">
          <div className="flex items-center justify-around">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path || (item.path !== "/home" && location.pathname.startsWith(item.path + "/"));
              return (
                <motion.button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  aria-current={isActive ? "page" : undefined}
                  className="relative flex-1 min-w-0 min-h-11 flex flex-col items-center gap-0.5 px-1 py-2 rounded-xl transition-all"
                  whileTap={{ scale: 0.85 }}
                >
                  {isActive && (
                    <motion.div
                      layoutId="nav-active"
                      className="absolute inset-0 gradient-primary rounded-xl"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <div className="relative z-10">
                    <item.icon className={`h-5 w-5 transition-colors ${isActive ? "text-primary-foreground stroke-[2.5]" : "text-muted-foreground"}`} />
                  </div>
                  <span className={`text-[11px] leading-tight whitespace-nowrap relative z-10 transition-colors ${isActive ? "font-black text-primary-foreground" : "font-semibold text-muted-foreground"}`}>
                    {t(item.labelKey)}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
