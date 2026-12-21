// City lifelines status board, in the style of FEMA "Community Lifelines"
// (FEMA Incident Stabilization Guide 2019; Community Lifelines Toolkit, Water Systems added 2023).
// Owner's choice (21 Dec 2026): DISPLAY ONLY, outside the two source documents. It groups the
// app's existing demo city data into 8 lifelines and colours each one:
//   green = working, yellow = disrupted or at risk but work is going on, red = broken with no fix yet,
//   grey = unknown (the app has no data for it).
// Rules are fixed and simple (below). Everything is DEMO. Nothing here predicts anything.
import { HOSPITALS, POWER_CUTS, ROADS, DRAINS, DRAIN_ALERT_PCT, bedsFreeTotal } from "./city-data.ts";
import { ALERTS } from "./alerts.ts";

export type LifelineStatus = "green" | "yellow" | "red" | "grey";
export type LifelineId = "safety" | "food" | "health" | "energy" | "comms" | "transport" | "hazmat" | "water";
export type Lifeline = {
  id: LifelineId;
  status: LifelineStatus;
  why: string;                         // i18n key
  vars?: Record<string, string | number>;
  focus?: string;                      // City screen section to open
};

const hasAlert = (kind: string) => ALERTS.some((a) => a.kind === kind);
const highAlert = (kind: string) => ALERTS.some((a) => a.kind === kind && a.level === "high");

export function lifelines(): Lifeline[] {
  const beds = bedsFreeTotal();
  const fullHospitals = HOSPITALS.filter((h) => h.bedsFree === 0).length;
  const topDrain = Math.max(...DRAINS.map((d) => d.levelPct));
  return [
    highAlert("flood")
      ? { id: "safety", status: "yellow", why: "ll.why.safetyFlood", focus: "drains" }
      : { id: "safety", status: "green", why: "ll.why.ok" },
    { id: "food", status: "grey", why: "ll.why.noData" },
    beds === 0
      ? { id: "health", status: "red", why: "ll.why.healthNone", focus: "beds" }
      : beds < 20 || fullHospitals > 0
        ? { id: "health", status: "yellow", why: "ll.why.healthLow", vars: { n: beds }, focus: "beds" }
        : { id: "health", status: "green", why: "ll.why.healthOk", vars: { n: beds }, focus: "beds" },
    POWER_CUTS.length
      ? { id: "energy", status: "yellow", why: "ll.why.energyCuts", vars: { n: POWER_CUTS.length }, focus: "power" }
      : { id: "energy", status: "green", why: "ll.why.ok", focus: "power" },
    { id: "comms", status: "grey", why: "ll.why.noData" },
    ROADS.length
      ? { id: "transport", status: "yellow", why: "ll.why.roads", vars: { n: ROADS.length }, focus: "roads" }
      : { id: "transport", status: "green", why: "ll.why.ok", focus: "bus" },
    { id: "hazmat", status: "grey", why: "ll.why.noData" },
    hasAlert("water") || topDrain >= DRAIN_ALERT_PCT
      ? { id: "water", status: "yellow", why: "ll.why.water", vars: { pct: topDrain }, focus: "water" }
      : { id: "water", status: "green", why: "ll.why.ok", focus: "water" },
  ];
}

export const statusCount = (ls: Lifeline[], s: LifelineStatus) => ls.filter((l) => l.status === s).length;
