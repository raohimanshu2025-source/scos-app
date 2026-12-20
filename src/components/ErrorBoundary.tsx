import { Component, ErrorInfo, ReactNode } from "react";
import { t } from "@/lib/i18n";

type State = { hasError: boolean };

export default class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false };
  static getDerivedStateFromError(): State {
    return { hasError: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("ErrorBoundary caught:", error, info);
  }
  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-6">
        <div className="text-center max-w-sm">
          <p className="text-5xl mb-4">😵</p>
          <h2 className="text-xl font-black text-foreground mb-2">{t("err.title")}</h2>
          <p className="text-sm text-muted-foreground mb-4">{t("err.body")}</p>
          <button
            onClick={() => { window.location.href = "/"; }}
            className="min-h-11 px-6 py-3 rounded-2xl gradient-primary text-primary-foreground font-bold text-sm shadow-glow"
          >
            {t("err.home")}
          </button>
        </div>
      </div>
    );
  }
}
