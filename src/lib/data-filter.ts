import type { Dataset, Label, Provider } from "./catalogue.ts";

/** Discover (BIS DX Table 2): text search over name, description, department and domain, plus label filter. */
export function searchDatasets(list: Dataset[], providers: Provider[], query: string, label: Label | null): Dataset[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return list.filter((d) => {
    if (label && d.label !== label) return false;
    if (!words.length) return true;
    const p = providers.find((x) => x.id === d.provider);
    const hay = [d.id, d.domain, d.name.en, d.name.hi, d.description.en, d.description.hi, p?.name.en, p?.name.hi].join(" ").toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}
