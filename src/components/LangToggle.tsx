import { useLanguage } from "@/hooks/use-language";
import { t } from "@/lib/i18n";

/** हिंदी / English switch. */
export default function LangToggle({ variant = "muted", className = "" }: { variant?: "muted" | "glass"; className?: string }) {
  const { lang, toggle } = useLanguage();
  const label = lang === "en" ? "हिंदी" : "English";
  const style = variant === "glass" ? "bg-white/20 backdrop-blur-md text-white" : "bg-muted text-foreground hover:bg-primary/10";
  return (
    <button
      onClick={toggle}
      // Spoken name starts with the visible word (WCAG 2.5.3 "label in name").
      aria-label={`${label}: ${t("common.switchLang")}`}
      className={`h-11 min-w-11 px-3 rounded-xl flex items-center justify-center transition-colors active:scale-95 ${style} ${className}`}
    >
      <span className="text-xs font-extrabold">{label}</span>
    </button>
  );
}
