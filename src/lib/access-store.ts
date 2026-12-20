// Consent requests, decisions and audit log (BIS DX 4.3, 5.3, 5.5, 7.4, 7.6). Demo only: kept on this phone.
export type ReqStatus = "pending" | "approved" | "rejected" | "revoked";
export type AccessRequest = { id: string; consumer: string; dataset: string; status: ReqStatus; at: string };
export type AuditEvent = { at: string; action: "requested" | "approved" | "rejected" | "revoked" | "reset"; request?: string };
export type AccessState = { requests: AccessRequest[]; audit: AuditEvent[] };

const KEY = "mykanpur_access_v1";

export function initialState(now = "2026-12-20T09:00:00+05:30"): AccessState {
  const requests: AccessRequest[] = [
    { id: "R1", consumer: "ward-ngo", dataset: "grievances-ward", status: "pending", at: now },
    { id: "R2", consumer: "control-room", dataset: "ambulance-positions", status: "pending", at: now },
    { id: "R3", consumer: "ad-company", dataset: "cctv-junctions", status: "pending", at: now },
    { id: "R4", consumer: "bus-app", dataset: "grievances-ward", status: "approved", at: now },
  ];
  const audit: AuditEvent[] = requests.map((r) => ({ at: now, action: "requested" as const, request: r.id }));
  audit.push({ at: now, action: "approved", request: "R4" });
  return { requests, audit };
}

const ALLOWED: Record<ReqStatus, AuditEvent["action"][]> = {
  pending: ["approved", "rejected"],
  approved: ["revoked"],
  rejected: [],
  revoked: [],
};

/** Apply a provider decision. Only allowed moves change anything; every change is logged. */
export function decide(state: AccessState, id: string, action: "approved" | "rejected" | "revoked", at = new Date().toISOString()): AccessState {
  const r = state.requests.find((x) => x.id === id);
  if (!r || !ALLOWED[r.status].includes(action)) return state;
  return {
    requests: state.requests.map((x) => (x.id === id ? { ...x, status: action } : x)),
    audit: [...state.audit, { at, action, request: id }],
  };
}

export function load(): AccessState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as AccessState;
      if (Array.isArray(s.requests) && Array.isArray(s.audit)) return s;
    }
  } catch { /* fall through */ }
  return initialState();
}

export function save(s: AccessState) {
  localStorage.setItem(KEY, JSON.stringify(s));
  window.dispatchEvent(new Event("accesschange"));
}

export function reset(): AccessState {
  const s = initialState();
  s.audit.push({ at: new Date().toISOString(), action: "reset" });
  save(s);
  return s;
}
