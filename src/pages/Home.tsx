import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Siren, Building2, Database, LifeBuoy, KeyRound, BarChart3, Moon, Sun, LogOut, ChevronRight, Mic,
  ShieldCheck, Home as HomeIcon, CheckCircle2, ScrollText,
} from "lucide-react";
import MobileLayout from "@/components/MobileLayout";
import KnowCity from "@/components/KnowCity";
import Lifelines from "@/components/Lifelines";
import FirstGuide, { guideSeen } from "@/components/FirstGuide";
import AlertCard from "@/components/AlertCard";
import { EmergencyNumbers } from "@/components/ResidentHelp";
import { t, pick } from "@/lib/i18n";
import { useLanguage } from "@/hooks/use-language";
import { useTheme } from "@/hooks/use-theme";
import { useRole } from "@/hooks/use-role";
import { useAccess } from "@/hooks/use-access";
import { setRole } from "@/lib/role";
import { ALERTS } from "@/lib/alerts";
import { DATASETS, PROVIDERS, LABELS, consumerById, datasetById } from "@/lib/catalogue";
import { labelStyle } from "@/lib/visuals";
import { shortTime } from "@/lib/format";

const stagger = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const fadeUp = { hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 120 } } };

export default function Home() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [guide, setGuide] = useState(() => params.get("guide") === "1" || !guideSeen());
  const closeGuide = () => { setGuide(false); if (params.get("guide")) setParams({}, { replace: true }); };
  const { lang, toggle: toggleLang } = useLanguage();
  const { theme, toggle: toggleTheme } = useTheme();
  const official = useRole() === "official";
  const { state } = useAccess();
  const pending = state.requests.filter((r) => r.status === "pending").length;
  const openCount = DATASETS.filter((d) => d.label === "public").length;

  const greeting = () => {
    const h = new Date().getHours();
    return t(h < 12 ? "greet.morning" : h < 17 ? "greet.afternoon" : "greet.evening");
  };

  const quickActions = official
    ? [
        { icon: Database, label: t("qa.catalogue"), bg: "gradient-primary", shadow: "shadow-glow", path: "/data" },
        { icon: KeyRound, label: t("qa.access"), bg: "gradient-warm", shadow: "shadow-glow-secondary", path: "/access" },
        { icon: Siren, label: t("qa.alerts"), bg: "gradient-success", shadow: "shadow-glow-success", path: "/alerts" },
        { icon: BarChart3, label: t("qa.insights"), bg: "gradient-cool", shadow: "", path: "/insights" },
      ]
    : [
        { icon: Siren, label: t("qa.alerts"), bg: "gradient-primary", shadow: "shadow-glow", path: "/alerts" },
        { icon: Building2, label: t("qa.city"), bg: "gradient-success", shadow: "shadow-glow-success", path: "/city" },
        { icon: Database, label: t("qa.data"), bg: "gradient-warm", shadow: "shadow-glow-secondary", path: "/data" },
        { icon: LifeBuoy, label: t("qa.help"), bg: "gradient-cool", shadow: "", path: "/help" },
      ];

  const switchUser = async () => {
    setRole(null);
    if ("caches" in window) {
      try { for (const k of await caches.keys()) await caches.delete(k); } catch { /* nothing cached */ }
    }
    navigate("/", { replace: true });
  };

  const iconBtn = "w-11 h-11 rounded-xl bg-muted flex items-center justify-center hover:bg-primary/10 transition-colors";
  const heroStats = official
    ? [
        { icon: Building2, label: t("home.statDepts"), value: PROVIDERS.length },
        { icon: KeyRound, label: t("home.statPending"), value: pending },
      ]
    : [
        { icon: Building2, label: t("home.statDepts"), value: PROVIDERS.length },
        { icon: Database, label: t("home.statOpen"), value: openCount },
      ];

  return (
    <MobileLayout>
      <motion.div className="px-5 pt-5" variants={stagger} initial="hidden" animate="show">
        {/* Header */}
        <motion.div variants={fadeUp} className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl gradient-hero flex items-center justify-center shadow-glow shrink-0">
              {official ? <ShieldCheck className="h-6 w-6 text-white" aria-hidden /> : <HomeIcon className="h-6 w-6 text-white" aria-hidden />}
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground font-medium">{greeting()} 👋</p>
              <p className="font-black text-foreground text-lg truncate">{t(official ? "role.official" : "role.resident")}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button onClick={toggleLang} aria-label={t("common.switchLang")} className={iconBtn}>
              <span className="text-xs font-extrabold text-foreground">{lang === "en" ? "हि" : "En"}</span>
            </button>
            <button onClick={toggleTheme} aria-label={t("common.switchTheme")} className={iconBtn}>
              {theme === "light" ? <Moon className="h-4 w-4 text-muted-foreground" /> : <Sun className="h-4 w-4 text-accent" />}
            </button>
            <button onClick={switchUser} aria-label={t("common.switchUser")} className={`${iconBtn} hover:bg-destructive/10`}>
              <LogOut className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
        </motion.div>

        {/* Hero card */}
        <motion.div variants={fadeUp} className="relative gradient-hero animated-gradient rounded-3xl p-6 mb-5 shadow-elevated overflow-hidden">
          <div className="absolute top-0 right-0 w-44 h-44 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4 animate-spin-slow" />
          <div className="absolute bottom-0 left-0 w-36 h-36 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/4" />
          <div className="absolute top-4 right-5 text-2xl animate-bounce-gentle" aria-hidden>{official ? "🗂️" : "🏙️"}</div>
          <div className="absolute inset-0 shimmer pointer-events-none" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              {official ? <Database className="h-4 w-4 text-white/70" aria-hidden /> : <Siren className="h-4 w-4 text-white/70" aria-hidden />}
              <p className="text-white/80 text-xs font-bold uppercase tracking-wider">{t(official ? "home.heroOfficial" : "home.heroResident")}</p>
            </div>
            <h1 className="text-4xl font-black text-white tracking-tight">{official ? DATASETS.length : ALERTS.length}</h1>
            <p className="text-white/80 text-xs font-semibold mb-5">{t(official ? "home.heroOfficialSub" : "home.heroResidentSub")}</p>
            <div className="flex gap-5">
              {heroStats.map((s) => (
                <div key={s.label} className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center">
                    <s.icon className="h-4 w-4 text-white" aria-hidden />
                  </div>
                  <div>
                    <p className="text-xs text-white/70 font-semibold">{s.label}</p>
                    <p className="text-sm font-extrabold text-white">{s.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Quick actions */}
        <motion.div variants={fadeUp} className="grid grid-cols-4 gap-3 mb-5">
          {quickActions.map((a, i) => (
            <motion.button
              key={a.path}
              onClick={() => navigate(a.path)}
              className="flex flex-col items-center gap-2"
              whileTap={{ scale: 0.85 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.05 }}
            >
              <div className={`w-14 h-14 rounded-2xl ${a.bg} flex items-center justify-center ${a.shadow}`}>
                <a.icon className="h-5 w-5 text-white" aria-hidden />
              </div>
              <span className="text-xs font-bold text-foreground text-center leading-tight">{a.label}</span>
            </motion.button>
          ))}
        </motion.div>

        {/* Speak to ask */}
        <motion.button
          variants={fadeUp}
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate("/ask?mic=1")}
          className="w-full mb-5 flex items-center gap-3 bg-card rounded-2xl p-3.5 shadow-card border border-primary/20 text-left"
        >
          <div className="w-11 h-11 rounded-xl gradient-hero flex items-center justify-center shadow-glow shrink-0">
            <Mic className="h-5 w-5 text-white" aria-hidden />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-foreground">{t("ask.cta")}</p>
            <p className="text-[11px] text-muted-foreground truncate">{t("ask.ctaHint")}</p>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground ml-auto shrink-0" aria-hidden />
        </motion.button>

        {!official && <motion.div variants={fadeUp}><KnowCity /></motion.div>}

        {/* City lifelines (FEMA Community Lifelines style, demo, display only) */}
        <motion.div variants={fadeUp}><Lifelines /></motion.div>

        {/* Alerts */}
        <motion.div variants={fadeUp} className="mb-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-black text-foreground">{t("home.alertsNow")}</h2>
            <button onClick={() => navigate("/alerts")} className="text-xs text-link font-bold flex items-center gap-0.5 min-h-11 pl-3 -mr-1">
              {t("common.seeAll")} <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            </button>
          </div>
          <div className="space-y-2">
            {ALERTS.slice(0, official ? 4 : 2).map((a, i) => <AlertCard key={a.id} a={a} i={i} />)}
          </div>
        </motion.div>

        {official ? (
          <>
            {/* Service status (BIS DX 5.6 status page) */}
            <motion.section variants={fadeUp} className="bg-card rounded-2xl p-4 shadow-card border border-border/50 mb-5">
              <h2 className="font-black text-foreground mb-3">{t("home.status")}</h2>
              <ul className="space-y-2">
                {["status.catalogue", "status.auth", "status.resource"].map((k) => (
                  <li key={k} className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-foreground">{t(k)}</span>
                    <span className="flex items-center gap-1 text-foreground font-bold text-xs"><CheckCircle2 className="h-4 w-4 text-success" aria-hidden />{t("status.up")}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[11px] text-muted-foreground mt-2">{t("status.note")}</p>
            </motion.section>

            {/* Datasets by label (BIS DX Table 4) */}
            <motion.section variants={fadeUp} className="grid grid-cols-2 gap-3 mb-5">
              {LABELS.map((l) => (
                <button key={l} onClick={() => navigate(`/data?label=${l}`)} className="text-left bg-card rounded-2xl p-4 shadow-card border border-border/50">
                  <span className={`text-[11px] font-black px-2 py-0.5 rounded-full ${labelStyle[l]}`}>{t(`label.${l}`)}</span>
                  <p className="text-3xl font-black text-foreground mt-2">{DATASETS.filter((d) => d.label === l).length}</p>
                  <p className="text-[11px] text-muted-foreground font-semibold leading-tight">{t(`label.${l}.desc`)}</p>
                </button>
              ))}
            </motion.section>

            {/* Recent audit log */}
            <motion.section variants={fadeUp} className="bg-card rounded-2xl p-4 shadow-card border border-border/50 mb-6">
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-black text-foreground flex items-center gap-2"><ScrollText className="h-4 w-4" aria-hidden />{t("home.recentAudit")}</h2>
                <button onClick={() => navigate("/access")} className="text-xs text-link font-bold min-h-11 pl-3">{t("common.seeAll")}</button>
              </div>
              <ul className="space-y-2">
                {[...state.audit].reverse().slice(0, 4).map((e, i) => {
                  const r = state.requests.find((x) => x.id === e.request);
                  const c = r ? consumerById(r.consumer) : undefined;
                  const d = r ? datasetById(r.dataset) : undefined;
                  return (
                    <li key={i} className="text-xs">
                      <p className="font-semibold text-foreground">{c && d ? t(`acc.ev.${e.action}`, { c: pick(c.name), d: pick(d.name) }) : t("acc.ev.reset")}</p>
                      <p className="text-[11px] text-muted-foreground">{shortTime(e.at)}</p>
                    </li>
                  );
                })}
              </ul>
            </motion.section>
          </>
        ) : (
          <motion.div variants={fadeUp} className="mb-2"><EmergencyNumbers /></motion.div>
        )}
      </motion.div>
      <FirstGuide open={guide} onClose={closeGuide} />
    </MobileLayout>
  );
}
