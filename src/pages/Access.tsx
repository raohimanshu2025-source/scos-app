import { motion } from "framer-motion";
import { Check, X, Undo2, ScrollText, RotateCcw, AlertTriangle } from "lucide-react";
import MobileLayout from "@/components/MobileLayout";
import PageHeader from "@/components/PageHeader";
import { t, pick } from "@/lib/i18n";
import { useLanguage } from "@/hooks/use-language";
import { useAccess } from "@/hooks/use-access";
import { consumerById, datasetById, providerById } from "@/lib/catalogue";
import { labelStyle } from "@/lib/visuals";
import { shortTime } from "@/lib/format";
import type { AccessRequest } from "@/lib/access-store";

const statusStyle = {
  pending: "bg-warning/15 text-foreground border border-warning/60",
  approved: "bg-success/15 text-foreground border border-success/60",
  rejected: "bg-destructive/15 text-foreground border border-destructive/60",
  revoked: "bg-muted text-muted-foreground",
};

export default function Access() {
  useLanguage();
  const { state, act, reset } = useAccess();
  const pending = state.requests.filter((r) => r.status === "pending");
  const decided = state.requests.filter((r) => r.status !== "pending");

  const Card = ({ r }: { r: AccessRequest }) => {
    const c = consumerById(r.consumer)!;
    const d = datasetById(r.dataset)!;
    return (
      <motion.div layout className="bg-card rounded-2xl p-4 shadow-card border border-border/50">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-extrabold text-foreground">{pick(c.name)}</p>
          <span className={`text-[11px] font-black px-2 py-0.5 rounded-full shrink-0 ${statusStyle[r.status]}`}>{t(`acc.status.${r.status}`)}</span>
        </div>
        <p className="text-xs text-foreground font-semibold mt-1">{t("acc.wants", { data: pick(d.name) })}</p>
        <p className="text-[11px] text-muted-foreground font-medium mt-0.5">{t("acc.purpose", { p: pick(c.purpose) })}</p>
        <div className="flex items-center gap-2 mt-2">
          <span className={`text-[11px] font-black px-2 py-0.5 rounded-full ${labelStyle[d.label]}`}>{t(`label.${d.label}`)}</span>
          <span className="text-[11px] text-muted-foreground font-medium truncate">{pick(providerById(d.provider)!.name)}</span>
        </div>
        {r.status === "pending" && d.label === "confidential" && (
          <p className="text-[11px] text-foreground font-bold mt-2 flex gap-1"><AlertTriangle className="h-3.5 w-3.5 shrink-0 text-destructive" aria-hidden />{t("acc.confWarn")}</p>
        )}
        {r.status === "pending" && (
          <div className="grid grid-cols-2 gap-2 mt-3">
            <button onClick={() => act(r.id, "rejected")} className="min-h-11 rounded-xl bg-muted text-foreground text-xs font-extrabold flex items-center justify-center gap-1.5">
              <X className="h-4 w-4" aria-hidden />{t("acc.reject")}
            </button>
            <button onClick={() => act(r.id, "approved")} className="min-h-11 rounded-xl gradient-success text-white text-xs font-extrabold flex items-center justify-center gap-1.5">
              <Check className="h-4 w-4" aria-hidden />{t("acc.approve")}
            </button>
          </div>
        )}
        {r.status === "approved" && (
          <button onClick={() => act(r.id, "revoked")} className="mt-3 w-full min-h-11 rounded-xl bg-destructive/10 border border-destructive/60 text-foreground text-xs font-extrabold flex items-center justify-center gap-1.5">
            <Undo2 className="h-4 w-4" aria-hidden />{t("acc.revoke")}
          </button>
        )}
      </motion.div>
    );
  };

  return (
    <MobileLayout>
      <div className="px-5 pt-5">
        <PageHeader title={t("acc.title")} subtitle={t("acc.sub")} />
        <h2 className="font-black text-foreground mb-2">{t("acc.pending")} · {pending.length}</h2>
        <div className="space-y-2 mb-5">
          {pending.length === 0 ? <p className="text-sm text-muted-foreground bg-card rounded-2xl p-4 border border-border/50">{t("acc.none")}</p> : pending.map((r) => <Card key={r.id} r={r} />)}
        </div>
        <h2 className="font-black text-foreground mb-2">{t("acc.decided")} · {decided.length}</h2>
        <div className="space-y-2 mb-5">{decided.map((r) => <Card key={r.id} r={r} />)}</div>

        <section className="bg-card rounded-2xl p-4 shadow-card border border-border/50 mb-4">
          <h2 className="font-black text-foreground flex items-center gap-2 mb-1"><ScrollText className="h-4 w-4" aria-hidden />{t("acc.audit")}</h2>
          <p className="text-[11px] text-muted-foreground mb-2">{t("acc.auditNote")}</p>
          <ol className="space-y-2">
            {[...state.audit].reverse().map((e, i) => {
              const r = state.requests.find((x) => x.id === e.request);
              const c = r ? consumerById(r.consumer) : undefined;
              const d = r ? datasetById(r.dataset) : undefined;
              return (
                <li key={i} className="text-xs border-b border-border/50 last:border-0 pb-2">
                  <p className="font-semibold text-foreground">{c && d ? t(`acc.ev.${e.action}`, { c: pick(c.name), d: pick(d.name) }) : t("acc.ev.reset")}</p>
                  <p className="text-[11px] text-muted-foreground">{shortTime(e.at)}</p>
                </li>
              );
            })}
          </ol>
        </section>
        <button onClick={reset} className="mb-6 min-h-11 px-4 rounded-xl bg-muted text-foreground text-xs font-extrabold flex items-center gap-1.5">
          <RotateCcw className="h-4 w-4" aria-hidden />{t("acc.reset")}
        </button>
      </div>
    </MobileLayout>
  );
}
