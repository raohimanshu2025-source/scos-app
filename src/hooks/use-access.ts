import { useEffect, useState } from "react";
import { AccessState, decide, load, save, reset } from "@/lib/access-store";

export function useAccess() {
  const [state, setState] = useState<AccessState>(load);
  useEffect(() => {
    const h = () => setState(load());
    window.addEventListener("accesschange", h);
    return () => window.removeEventListener("accesschange", h);
  }, []);
  const act = (id: string, action: "approved" | "rejected" | "revoked") => {
    const next = decide(state, id, action);
    if (next !== state) save(next);
  };
  return { state, act, reset: () => setState(reset()) };
}
