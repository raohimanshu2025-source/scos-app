import { Phone, ExternalLink } from "lucide-react";
import { t } from "@/lib/i18n";

// National / state numbers that work across Kanpur. No department-local numbers are guessed.
const EMERGENCY = [
  { num: "112", key: "em.112" },
  { num: "101", key: "em.101" },
  { num: "108", key: "em.108" },
];
const COMPLAIN = [
  { href: "tel:1912", label: "1912", key: "help.1912" },
  { href: "tel:1076", label: "1076", key: "help.1076" },
  { href: "https://jansunwai.up.gov.in", label: "jansunwai.up.gov.in", key: "help.jansunwai" },
];

export function SafetyTips({ kind, count }: { kind: string; count: number }) {
  return (
    <section className="bg-card rounded-2xl p-4 shadow-card border border-success/30 mb-5">
      <h3 className="font-black text-foreground mb-2">{t("alert.what")} ✅</h3>
      <ul className="space-y-1.5">
        {Array.from({ length: count }, (_, i) => i + 1).map((n) => (
          <li key={n} className="text-sm text-foreground font-medium flex gap-2">
            <span className="text-success font-black" aria-hidden>•</span>{t(`tip.${kind}.${n}`)}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function EmergencyNumbers() {
  return (
    <section className="mb-5">
      <h3 className="font-black text-foreground mb-3">{t("res.emergency")}</h3>
      <div className="grid grid-cols-3 gap-3">
        {EMERGENCY.map((e) => (
          <a
            key={e.num}
            href={`tel:${e.num}`}
            aria-label={`${t("common.call")} ${e.num}, ${t(e.key)}`}
            className="min-h-11 bg-card rounded-2xl p-3 shadow-card border border-border/50 flex flex-col items-center gap-1 active:scale-95 transition-transform"
          >
            <div className="w-10 h-10 rounded-xl gradient-warm flex items-center justify-center"><Phone className="h-4 w-4 text-white" aria-hidden /></div>
            <span className="text-lg font-black text-foreground">{e.num}</span>
            <span className="text-[11px] text-muted-foreground font-semibold text-center leading-tight">{t(e.key)}</span>
          </a>
        ))}
      </div>
    </section>
  );
}

export function WhereToComplain() {
  return (
    <section className="mb-5">
      <h3 className="font-black text-foreground mb-3">{t("help.complain")}</h3>
      <div className="space-y-2">
        {COMPLAIN.map((c) => {
          const web = c.href.startsWith("http");
          return (
            <a
              key={c.href}
              href={c.href}
              {...(web ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="min-h-11 flex items-center gap-3 bg-card rounded-2xl p-3.5 shadow-card border border-border/50"
            >
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                {web ? <ExternalLink className="h-4 w-4 text-white" aria-hidden /> : <Phone className="h-4 w-4 text-white" aria-hidden />}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-foreground break-all">{c.label}</p>
                <p className="text-[11px] text-muted-foreground font-medium">{t(c.key)}</p>
              </div>
            </a>
          );
        })}
      </div>
      <p className="text-[11px] text-muted-foreground mt-2">{t("help.note")}</p>
    </section>
  );
}
