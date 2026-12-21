import { useNavigate } from "react-router-dom";
import { Info, ShieldAlert, Utensils, HeartPulse, Zap, RadioTower, Bus, FlaskConical, Droplets, type LucideIcon } from "lucide-react";
import { t } from "@/lib/i18n";
import { lifelines, statusCount, type LifelineId, type LifelineStatus } from "@/lib/lifelines";

const icon: Record<LifelineId, LucideIcon> = {
  safety: ShieldAlert, food: Utensils, health: HeartPulse, energy: Zap, comms: RadioTower, transport: Bus, hazmat: FlaskConical, water: Droplets,
};
// Colour is never the only sign: every card also says the status in words.
const chip: Record<LifelineStatus, string> = {
  green: "bg-success/15 border-success/60",
  yellow: "bg-warning/20 border-warning/70",
  red: "bg-destructive/15 border-destructive/60",
  grey: "bg-muted border-border",
};
const dot: Record<LifelineStatus, string> = { green: "bg-success", yellow: "bg-warning", red: "bg-destructive", grey: "bg-muted-foreground/50" };
const tile: Record<LifelineStatus, string> = { green: "gradient-success", yellow: "gradient-accent", red: "gradient-warm", grey: "bg-muted-foreground/60" };

/** City lifelines board (FEMA Community Lifelines style). DEMO, display only. */
export default function Lifelines() {
  const navigate = useNavigate();
  const ls = lifelines();
  return (
    <section className="mb-5" aria-labelledby="ll-title">
      <div className="flex items-center gap-2 mb-1">
        <h2 id="ll-title" className="font-black text-foreground">{t("ll.title")}</h2>
        <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-accent/25 text-foreground">{t("common.demo")}</span>
      </div>
      <p className="text-xs text-muted-foreground font-semibold mb-3">{t("ll.sub")}</p>
      <div className="flex flex-wrap gap-2 mb-3" aria-label={t("ll.title")}>
        {(["green", "yellow", "red", "grey"] as LifelineStatus[]).map((s) => (
          <span key={s} className={`text-[11px] font-black px-2.5 py-1 rounded-full border text-foreground flex items-center gap-1.5 ${chip[s]}`}>
            <span className={`w-2 h-2 rounded-full ${dot[s]}`} aria-hidden />{t(`ll.s.${s}`)} · {statusCount(ls, s)}
          </span>
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-3">
        {ls.map((l) => {
          const Icon = icon[l.id];
          const body = (
            <>
              <div className="flex items-center gap-2 mb-1.5">
                <div className={`w-8 h-8 rounded-lg ${tile[l.status]} flex items-center justify-center shrink-0`}><Icon className="h-4 w-4 text-white" aria-hidden /></div>
                <span className={`text-[11px] font-black px-2 py-0.5 rounded-full border text-foreground ${chip[l.status]}`}>{t(`ll.s.${l.status}`)}</span>
              </div>
              <p className="text-sm font-black text-foreground leading-tight">{t(`ll.${l.id}`)}</p>
              <p className="text-[11px] text-muted-foreground font-semibold leading-snug mt-0.5">{t(l.why, l.vars)}</p>
            </>
          );
          const cls = "w-full h-full text-left bg-card rounded-2xl p-3 shadow-card border border-border/50";
          return (
            <li key={l.id}>
              {l.focus
                ? <button onClick={() => navigate(`/city?focus=${l.focus}`)} className={`${cls} min-h-11 active:scale-[0.98] transition-transform`}>{body}</button>
                : <div className={cls}>{body}</div>}
            </li>
          );
        })}
      </ul>
      <p className="text-[11px] text-muted-foreground mt-2 flex gap-1.5">
        <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden /><span>{t("ll.note")}</span>
      </p>
    </section>
  );
}
