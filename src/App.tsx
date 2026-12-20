import { lazy, Suspense, ReactNode } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Welcome from "./pages/Welcome";
import { useRole } from "@/hooks/use-role";
import { useTheme } from "@/hooks/use-theme";
import { t } from "@/lib/i18n";
import type { Role } from "@/lib/role";

const Home = lazy(() => import("./pages/Home"));
const Alerts = lazy(() => import("./pages/Alerts"));
const AlertDetail = lazy(() => import("./pages/AlertDetail"));
const City = lazy(() => import("./pages/City"));
const Data = lazy(() => import("./pages/Data"));
const DatasetDetail = lazy(() => import("./pages/DatasetDetail"));
const Access = lazy(() => import("./pages/Access"));
const Insights = lazy(() => import("./pages/Insights"));
const Help = lazy(() => import("./pages/Help"));
const Ask = lazy(() => import("./pages/Ask"));

function Opening() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-background" role="status">
      <div className="w-10 h-10 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
      <p className="text-sm text-muted-foreground font-semibold">{t("common.opening")}</p>
    </div>
  );
}

/** Screens after the first one need a chosen role; some are for one role only. */
function NeedsRole({ children, only }: { children: ReactNode; only?: Role }) {
  const role = useRole();
  if (!role) return <Navigate to="/" replace />;
  if (only && role !== only) return <Navigate to="/home" replace />;
  return <>{children}</>;
}

function StartScreen() {
  return useRole() ? <Navigate to="/home" replace /> : <Welcome />;
}

export default function App() {
  useTheme(); // apply saved light/dark mode on every screen
  return (
    <BrowserRouter>
      <Suspense fallback={<Opening />}>
        <Routes>
          <Route path="/" element={<StartScreen />} />
          <Route path="/home" element={<NeedsRole><Home /></NeedsRole>} />
          <Route path="/alerts" element={<NeedsRole><Alerts /></NeedsRole>} />
          <Route path="/alerts/:id" element={<NeedsRole><AlertDetail /></NeedsRole>} />
          <Route path="/city" element={<NeedsRole><City /></NeedsRole>} />
          <Route path="/data" element={<NeedsRole><Data /></NeedsRole>} />
          <Route path="/data/:id" element={<NeedsRole><DatasetDetail /></NeedsRole>} />
          <Route path="/help" element={<NeedsRole><Help /></NeedsRole>} />
          <Route path="/ask" element={<NeedsRole><Ask /></NeedsRole>} />
          <Route path="/access" element={<NeedsRole only="official"><Access /></NeedsRole>} />
          <Route path="/insights" element={<NeedsRole only="official"><Insights /></NeedsRole>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
