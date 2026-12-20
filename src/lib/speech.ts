// Phone's own voice: speech-to-text and text-to-speech.
// - In a browser: Web Speech API (where the browser has it).
// - In the Android app: Android's own speech service and voice, through Capacitor plugins,
//   because the Android WebView has no Web Speech API.
// Nothing is stored. Only the recognised words come back to the app.
import { Capacitor } from "@capacitor/core";
import { getLang } from "./i18n";

export type Rec = {
  lang: string; interimResults: boolean; maxAlternatives: number; continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null;
  start(): void; stop(): void; abort(): void;
};

const native = () => Capacitor.isNativePlatform();
const voiceLang = () => (getLang() === "hi" ? "hi-IN" : "en-IN");

export function recognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  if (native()) return true; // checked again (and permission asked) when the mic starts
  const w = window as unknown as Record<string, unknown>;
  return !!(w.SpeechRecognition || w.webkitSpeechRecognition);
}

function nativeRecognition(): Rec {
  let stopped = false;
  const rec: Rec = {
    lang: voiceLang(), interimResults: false, maxAlternatives: 1, continuous: false,
    onresult: null, onerror: null, onend: null,
    start() {
      void (async () => {
        const { SpeechRecognition } = await import("@capacitor-community/speech-recognition");
        const fail = (error: string) => { rec.onerror?.({ error }); rec.onend?.(); };
        try {
          const { available } = await SpeechRecognition.available();
          if (!available) return fail("service-not-allowed");
          let perm = await SpeechRecognition.checkPermissions();
          if (perm.speechRecognition !== "granted") perm = await SpeechRecognition.requestPermissions();
          if (perm.speechRecognition !== "granted") return fail("not-allowed");
          const { matches } = await SpeechRecognition.start({ language: rec.lang, maxResults: 1, partialResults: false, popup: false });
          const said = matches?.[0]?.trim();
          if (said && !stopped) {
            const item = Object.assign([{ transcript: said }], { isFinal: true });
            rec.onresult?.({ results: [item] });
          }
          rec.onend?.();
        } catch {
          // "No match" or the user stopped: end quietly, the screen shows the mic again.
          rec.onend?.();
        }
      })();
    },
    stop() { void import("@capacitor-community/speech-recognition").then(({ SpeechRecognition }) => SpeechRecognition.stop()).catch(() => {}); },
    abort() { stopped = true; rec.stop(); },
  };
  return rec;
}

export function createRecognition(): Rec | null {
  if (native()) return nativeRecognition();
  const w = window as unknown as Record<string, new () => Rec>;
  const C = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!C) return null;
  const r = new C();
  r.lang = voiceLang();
  r.interimResults = true;
  r.maxAlternatives = 1;
  r.continuous = false;
  return r;
}

export function speak(text: string) {
  if (typeof window === "undefined") return;
  if (native()) {
    void import("@capacitor-community/text-to-speech")
      .then(async ({ TextToSpeech }) => { await TextToSpeech.stop(); await TextToSpeech.speak({ text, lang: voiceLang(), rate: 0.95 }); })
      .catch(() => { /* no voice on this phone: the answer is still shown as text */ });
    return;
  }
  if (!("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = voiceLang();
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  } catch {
    /* no voice on this device: the answer is still shown as text */
  }
}

export function stopSpeaking() {
  if (native()) {
    void import("@capacitor-community/text-to-speech").then(({ TextToSpeech }) => TextToSpeech.stop()).catch(() => {});
    return;
  }
  try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
}
