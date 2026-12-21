import { useEffect, useRef, useState } from "react";
import { Building2, Mic, Siren, X } from "lucide-react";
import { t } from "@/lib/i18n";
import { useRole } from "@/hooks/use-role";

const KEY = "mykanpur_guide_v1";
export const guideSeen = () => { try { return localStorage.getItem(KEY) === "done"; } catch { return true; } };
const markSeen = () => { try { localStorage.setItem(KEY, "done"); } catch { /* ignore */ } };

/** Three short screens on first open (and from Help → "Show the guide again"). */
export default function FirstGuide({ open, onClose }: { open: boolean; onClose: () => void }) {
  const official = useRole() === "official";
  const [step, setStep] = useState(0);
  const nextRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (open) { setStep(0); setTimeout(() => nextRef.current?.focus(), 50); } }, [open]);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  });
  if (!open) return null;
  const steps = [
    { icon: Building2, bg: "gradient-cool", title: t("guide.1.title"), body: t(official ? "guide.1.bodyOfficial" : "guide.1.body") },
    { icon: Mic, bg: "gradient-hero", title: t("guide.2.title"), body: t("guide.2.body") },
    { icon: Siren, bg: "gradient-warm", title: t("guide.3.title"), body: t("guide.3.body") },
  ];
  const s = steps[step];
  const Icon = s.icon;
  const last = step === steps.length - 1;
  function close() { markSeen(); onClose(); }
  return (
    <div className="fixed inset-0 z-[60] bg-foreground/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="guide-title">
      <div className="w-full max-w-md bg-card rounded-3xl p-6 shadow-elevated border border-border/50 relative">
        <button onClick={close} aria-label={t("guide.skip")} className="absolute top-3 right-3 w-11 h-11 rounded-xl bg-muted flex items-center justify-center"><X className="h-4 w-4" aria-hidden /></button>
        <p className="text-[11px] font-black text-muted-foreground mb-3">{t("guide.step", { n: step + 1, of: steps.length })}</p>
        <div className={`w-16 h-16 rounded-2xl ${s.bg} flex items-center justify-center mb-4 shadow-glow`}><Icon className="h-8 w-8 text-white" aria-hidden /></div>
        <h2 id="guide-title" className="text-xl font-black text-foreground mb-2">{s.title}</h2>
        <p className="text-sm text-foreground font-medium leading-relaxed mb-6">{s.body}</p>
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5 mr-auto" aria-hidden>
            {steps.map((_, i) => <span key={i} className={`h-2 rounded-full transition-all ${i === step ? "w-6 bg-primary" : "w-2 bg-muted-foreground/30"}`} />)}
          </div>
          {!last && <button onClick={close} className="min-h-11 px-4 rounded-xl text-sm font-extrabold text-foreground bg-muted">{t("guide.skip")}</button>}
          <button ref={nextRef} onClick={() => (last ? close() : setStep(step + 1))} className="min-h-11 px-5 rounded-xl gradient-primary text-primary-foreground text-sm font-extrabold">
            {last ? t("guide.start") : t("guide.next")}
          </button>
        </div>
      </div>
    </div>
  );
}
