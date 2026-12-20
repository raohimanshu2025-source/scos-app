import { BedDouble, Zap, Droplets, Wind, CloudRain, Construction, Waves, Bus, Trash2, MessageSquareWarning, ShieldAlert, type LucideIcon } from "lucide-react";
import type { Domain, Label } from "./catalogue";

export const domainIcon: Record<Domain, LucideIcon> = {
  health: BedDouble, power: Zap, water: Droplets, air: Wind, weather: CloudRain, roads: Construction,
  flood: Waves, transit: Bus, waste: Trash2, grievance: MessageSquareWarning, safety: ShieldAlert,
};
export const domainBg: Record<Domain, string> = {
  health: "gradient-secondary", power: "gradient-accent", water: "gradient-cool", air: "gradient-success", weather: "gradient-primary",
  roads: "gradient-warm", flood: "gradient-cool", transit: "gradient-primary", waste: "gradient-success", grievance: "gradient-warm", safety: "gradient-secondary",
};
export const labelStyle: Record<Label, string> = {
  public: "bg-success/15 text-foreground border border-success/60",
  protected: "bg-info/15 text-foreground border border-info/60",
  private: "bg-warning/15 text-foreground border border-warning/60",
  confidential: "bg-destructive/15 text-foreground border border-destructive/60",
};
export const alertDomain = { flood: "flood", air: "air", power: "power", water: "water" } as const;

/** CPCB AQI bands. */
export function aqiBand(aqi: number): string {
  if (aqi <= 50) return "aqi.good";
  if (aqi <= 100) return "aqi.satisfactory";
  if (aqi <= 200) return "aqi.moderate";
  if (aqi <= 300) return "aqi.poor";
  if (aqi <= 400) return "aqi.veryPoor";
  return "aqi.severe";
}
