// City alerts from the service-delivery layer (City OS Fig. 1): each is derived from a catalogue dataset.
// DEMO alerts only. Nothing here is live.
import type { Named } from "./catalogue.ts";

export type CityAlert = {
  id: string;
  kind: "flood" | "air" | "power" | "water";
  level: "high" | "medium";
  dataset: string;
  area: Named;
  tips: number; // how many tip keys tip.<kind>.1..n exist
};

export const ALERTS: CityAlert[] = [
  { id: "A1", kind: "flood", level: "high", dataset: "drain-levels", area: { en: "Govind Nagar", hi: "गोविंद नगर" }, tips: 3 },
  { id: "A2", kind: "air", level: "medium", dataset: "air-quality", area: { en: "Jajmau, Panki", hi: "जाजमऊ, पनकी" }, tips: 3 },
  { id: "A3", kind: "power", level: "medium", dataset: "power-shutdowns", area: { en: "Kidwai Nagar, Govind Nagar", hi: "किदवई नगर, गोविंद नगर" }, tips: 3 },
  { id: "A4", kind: "water", level: "medium", dataset: "water-schedule", area: { en: "Barra", hi: "बर्रा" }, tips: 2 },
];
