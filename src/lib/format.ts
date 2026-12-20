import { dateLocale } from "@/lib/i18n";

/** Time of an ISO timestamp in India time, e.g. "20 Dec, 9:00 am". */
export function shortTime(iso: string): string {
  return new Date(iso).toLocaleString(dateLocale(), { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
}
