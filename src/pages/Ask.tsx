import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Square, Send, Volume2, ShieldCheck } from "lucide-react";
import MobileLayout from "@/components/MobileLayout";
import PageHeader from "@/components/PageHeader";
import { t } from "@/lib/i18n";
import { useLanguage } from "@/hooks/use-language";
import { parse } from "@/lib/ask";
import { answer, Answer } from "@/lib/ask-answer";

import { useCityNow } from "@/hooks/use-city-now";
import { createRecognition, recognitionSupported, speak } from "@/lib/speech";

const EXAMPLES = ["ask.ex1", "ask.ex2", "ask.ex3", "ask.ex4", "ask.ex5", "ask.ex6"];

export default function Ask() {
  useLanguage();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [text, setText] = useState("");
  const [heard, setHeard] = useState("");
  const [listening, setListening] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [ans, setAns] = useState<Answer | null>(null);
  const recRef = useRef<ReturnType<typeof createRecognition>>(null);
  const supported = recognitionSupported();
  const feed = useCityNow();

  const ask = (q: string, viaVoice: boolean) => {
    const a = answer(parse(q), feed);
    setAns(a);
    if (viaVoice) setHeard(q);
    speak(a.text);
    // The app opens the matching screen; the answer stays on top of it.
    if (a.route) navigate(a.route, { state: { answer: a.text, heard: q } });
  };

  const startMic = () => {
    setProblem(null);
    if (!supported) { setProblem(t("ask.noMic")); return; }
    const r = createRecognition();
    if (!r) return;
    recRef.current = r;
    let finalText = "";
    r.onresult = (e) => {
      let interim = "";
      for (let i = 0; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finalText += res[0].transcript;
        else interim += res[0].transcript;
      }
      setHeard((finalText || interim).trim());
    };
    r.onerror = (e) => {
      setListening(false);
      if (e.error === "not-allowed" || e.error === "service-not-allowed") setProblem(t("ask.micDenied"));
    };
    r.onend = () => {
      setListening(false);
      if (finalText.trim()) ask(finalText.trim(), true);
    };
    setListening(true);
    try { r.start(); } catch { setListening(false); }
  };

  const stopMic = () => { recRef.current?.stop(); };

  useEffect(() => {
    if (params.get("mic") === "1" && supported) startMic();
    return () => recRef.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <MobileLayout hideMic>
      <div className="px-5 pt-5">
        <PageHeader title={t("ask.title")} subtitle={t("ask.ctaHint")} />

        <div className="flex flex-col items-center py-4">
          <motion.button
            onClick={listening ? stopMic : startMic}
            aria-label={listening ? t("ask.listening") : t("ask.tapMic")}
            aria-pressed={listening}
            whileTap={{ scale: 0.9 }}
            className={`relative w-28 h-28 rounded-full flex items-center justify-center shadow-elevated ${listening ? "gradient-warm" : "gradient-hero"}`}
          >
            {listening && <span className="absolute inset-0 rounded-full gradient-warm animate-pulse-ring" aria-hidden />}
            {listening ? <Square className="h-10 w-10 text-white relative" /> : <Mic className="h-12 w-12 text-white relative" />}
          </motion.button>
          <p className="text-sm font-extrabold text-foreground mt-4" aria-live="polite">{listening ? t("ask.listening") : t("ask.tapMic")}</p>
          {problem && <p role="alert" className="text-xs text-foreground bg-destructive/10 border border-destructive/60 rounded-xl px-3 py-2 font-bold mt-2 text-center">{problem}</p>}
        </div>

        {heard && (
          <div className="bg-muted rounded-2xl px-4 py-3 mb-3">
            <p className="text-[11px] text-muted-foreground font-bold">{t("ask.heard")}</p>
            <p className="text-sm text-foreground font-semibold">“{heard}”</p>
          </div>
        )}

        <AnimatePresence>
          {ans && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl p-4 shadow-card border border-primary/30 mb-4" aria-live="polite">
              <p className="text-base text-foreground font-bold">{ans.text}</p>
              <div className="flex gap-2 mt-3 flex-wrap">
                <button onClick={() => speak(ans.text)} className="min-h-11 px-4 rounded-xl bg-muted text-foreground text-xs font-extrabold flex items-center gap-1.5">
                  <Volume2 className="h-4 w-4" aria-hidden /> {t("ask.hearAgain")}
                </button>
                {ans.route && (
                  <button onClick={() => navigate(ans.route!, { state: { answer: ans.text } })} className="min-h-11 px-4 rounded-xl gradient-primary text-primary-foreground text-xs font-extrabold">
                    {t("ask.openScreen")}
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <form
          onSubmit={(e) => { e.preventDefault(); if (text.trim()) ask(text.trim(), false); }}
          className="flex gap-2 mb-5"
        >
          <label className="flex-1">
            <span className="sr-only">{t("ask.typeHere")}</span>
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t("ask.typeHere")}
              className="w-full h-12 px-4 rounded-2xl bg-card border border-border shadow-card text-sm font-semibold text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </label>
          <button type="submit" aria-label={t("ask.send")} className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center shadow-glow shrink-0">
            <Send className="h-5 w-5 text-white" />
          </button>
        </form>

        <h2 className="font-black text-foreground mb-3">{t("ask.tryAsking")}</h2>
        <div className="flex flex-wrap gap-2 mb-5">
          {EXAMPLES.map((k) => (
            <button key={k} onClick={() => { setText(t(k)); ask(t(k), false); }} className="min-h-11 px-3.5 rounded-xl bg-card border border-border/60 shadow-card text-xs font-bold text-foreground text-left">
              {t(k)}
            </button>
          ))}
        </div>

        <p className="text-[11px] text-muted-foreground mb-6 flex gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden />
          <span>{t("ask.privacy")}</span>
        </p>
      </div>
    </MobileLayout>
  );
}
