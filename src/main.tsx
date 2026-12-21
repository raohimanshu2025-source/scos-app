import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import ErrorBoundary from "./components/ErrorBoundary.tsx";
import "./index.css";
import { Capacitor } from "@capacitor/core";
import { getLang } from "./lib/i18n";
import { listenForInstall } from "./lib/install";

// Tell the browser and screen readers which language is showing.
const syncHtmlLang = () => { document.documentElement.lang = getLang(); };
syncHtmlLang();
window.addEventListener("langchange", syncHtmlLang);

// Offline app shell (own files only). Off in dev, inside frames and in the Android app
// (the Android app already carries its files).
if ("serviceWorker" in navigator) {
  const killed = new URLSearchParams(window.location.search).get("sw") === "off";
  if (import.meta.env.PROD && window.self === window.top && !killed && !Capacitor.isNativePlatform()) {
    window.addEventListener("load", () => { navigator.serviceWorker.register("/sw.js").catch(() => {}); });
  } else {
    navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister().catch(() => {})));
  }
}

if (!Capacitor.isNativePlatform()) listenForInstall();

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
