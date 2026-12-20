import { useEffect, useState } from "react";
import { getLang, setLang, Language } from "@/lib/i18n";

export function useLanguage() {
  const [lang, setLangState] = useState<Language>(getLang());
  useEffect(() => {
    const h = () => setLangState(getLang());
    window.addEventListener("langchange", h);
    return () => window.removeEventListener("langchange", h);
  }, []);
  const toggle = () => setLang(lang === "en" ? "hi" : "en");
  return { lang, toggle };
}
