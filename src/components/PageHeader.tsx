import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { t } from "@/lib/i18n";
import LangToggle from "@/components/LangToggle";

/** Title row used by every inner screen: back, title, language switch. */
export default function PageHeader({ title, subtitle, back = "/home" }: { title: string; subtitle?: string; back?: string | -1 }) {
  const navigate = useNavigate();
  return (
    <div className="flex items-center gap-3 mb-5">
      <button
        onClick={() => (back === -1 ? navigate(-1) : navigate(back))}
        aria-label={t("common.back")}
        className="w-11 h-11 rounded-xl bg-muted flex items-center justify-center hover:bg-primary/10 transition-colors shrink-0"
      >
        <ArrowLeft className="h-5 w-5 text-foreground" />
      </button>
      <div className="flex-1 min-w-0">
        <h1 className="text-xl font-black text-foreground leading-tight">{title}</h1>
        {subtitle && <p className="text-xs text-muted-foreground font-semibold">{subtitle}</p>}
      </div>
      <LangToggle />
    </div>
  );
}
