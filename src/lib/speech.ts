// Phone's own voice: speech-to-text (Web Speech API, where the browser has it) and text-to-speech.
import { getLang } from "./i18n";

type Rec = {
  lang: string; interimResults: boolean; maxAlternatives: number; continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null;
  start(): void; stop(): void; abort(): void;
};

export function recognitionSupported(): boolean {
  const w = window as unknown as Record<string, unknown>;
  return typeof window !== "undefined" && !!(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function createRecognition(): Rec | null {
  const w = window as unknown as Record<string, new () => Rec>;
  const C = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!C) return null;
  const r = new C();
  r.lang = getLang() === "hi" ? "hi-IN" : "en-IN";
  r.interimResults = true;
  r.maxAlternatives = 1;
  r.continuous = false;
  return r;
}

export function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = getLang() === "hi" ? "hi-IN" : "en-IN";
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  } catch {
    /* no voice on this device: the answer is still shown as text */
  }
}

export function stopSpeaking() {
  try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
}
