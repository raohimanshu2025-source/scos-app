import { useEffect, useState } from "react";
import { currentFeed, refreshFeed, type CityNow } from "@/lib/real-feed";

/** Real Kanpur weather + air (Open-Meteo estimate), or null while missing/offline (= show demo). */
export function useCityNow(): CityNow | null {
  const [now, setNow] = useState<CityNow | null>(() => currentFeed());
  useEffect(() => {
    const on = () => setNow(currentFeed());
    window.addEventListener("feedchange", on);
    refreshFeed().then((d) => { if (d) setNow(d); });
    return () => window.removeEventListener("feedchange", on);
  }, []);
  return now;
}
