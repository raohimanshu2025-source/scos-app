import { FlaskConical } from "lucide-react";
import { t } from "@/lib/i18n";

/** Shown on every screen: this is a research prototype with demo data, not an official app. */
export default function DemoBanner() {
  return (
    <div role="note" className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-accent/20 text-foreground text-[11px] font-bold text-center">
      <FlaskConical className="h-3.5 w-3.5 shrink-0" aria-hidden />
      <span>{t("demo.banner")}</span>
    </div>
  );
}
