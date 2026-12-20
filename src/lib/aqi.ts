/** CPCB AQI bands -> i18n key. */
export function aqiLevelKey(aqi: number): string {
  if (aqi <= 50) return "aqi.good";
  if (aqi <= 100) return "aqi.satisfactory";
  if (aqi <= 200) return "aqi.moderate";
  if (aqi <= 300) return "aqi.poor";
  if (aqi <= 400) return "aqi.veryPoor";
  return "aqi.severe";
}
