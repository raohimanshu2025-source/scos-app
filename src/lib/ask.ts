// Reads a spoken or typed question (Hindi, English or Hinglish) ON THE PHONE with plain word lists.
// No AI and nothing is sent to a server. Unknown questions get a clear "not understood" + examples.
import { HOSPITALS, AREAS } from "./city-data.ts";

export type Intent =
  | { kind: "beds"; hospital?: string }
  | { kind: "power"; area?: string }
  | { kind: "water" }
  | { kind: "air" }
  | { kind: "rain" }
  | { kind: "roads" }
  | { kind: "drains" }
  | { kind: "bus" }
  | { kind: "waste" }
  | { kind: "grievance" }
  | { kind: "emergency" }
  | { kind: "who"; domain: string }
  | { kind: "open"; screen: "home" | "alerts" | "city" | "data" | "help" }
  | { kind: "unknown" };

/** Lower-case, drop the nukta dot and punctuation so "ज़िम्मेदार" = "जिम्मेदार". */
export function normalize(s: string): string {
  return ` ${s.toLowerCase().replace(/\u093C/g, "").replace(/[?.,!।"'’]/g, " ").replace(/\s+/g, " ").trim()} `;
}

const W = {
  beds: ["bed", "beds", "बेड", "बिस्तर", "icu", "bistar", "palang"],
  hospital: ["hospital", "अस्पताल", "हॉस्पिटल", "हास्पिटल", "aspatal", "aspataal", "doctor", "डॉक्टर"],
  power: ["power", "electricity", "bijli", "bijlee", "light", "current", "बिजली", "लाइट", "कटौती", "बत्ती", "करंट", "kesco", "केस्को"],
  water: ["water", "pani", "paani", "पानी", "जल सप्लाई", "नल", "supply", "सप्लाई", "jal kal", "jalkal", "जलकल"],
  air: ["air", "aqi", "pollution", "smog", "hawa", "pradushan", "हवा", "प्रदूषण", "धुआं", "धुंआ", "स्मॉग"],
  rain: ["rain", "weather", "temperature", "baarish", "barish", "mausam", "garmi", "sardi", "thand", "बारिश", "मौसम", "बरसात", "तापमान", "गर्मी", "सर्दी", "ठंड"],
  roads: ["road", "roads", "traffic", "jam", "sadak", "sadkein", "rasta", "सड़क", "सडक", "रोड", "जाम", "ट्रैफिक", "रास्ता", "रास्ते"],
  emergency: ["emergency", "ambulance", "police", "helpline", "एम्बुलेंस", "एंबुलेंस", "पुलिस", "आपात", "हेल्पलाइन", "इमरजेंसी", "fire brigade", "फायर ब्रिगेड", "damkal", "दमकल", "number", "नंबर"],
  drains: ["drain", "drains", "flood", "waterlog", "nala", "naala", "naali", "badh", "baadh", "jalbharav", "नाला", "नाले", "नाली", "बाढ़", "जलभराव"],
  bus: ["bus", "buses", "बस", "city bus", "सिटी बस"],
  waste: ["garbage", "waste", "trash", "kooda", "kuda", "kachra", "कूड़ा", "कूडा", "कचरा", "कूड़ागाड़ी"],
  grievance: ["complaint", "complaints", "grievance", "shikayat", "शिकायत"],
  who: ["who", "which department", "responsible", "handles", "कौन देखता", "कौन देता", "किसकी", "किसका", "विभाग", "जिम्मेदार", "जिम्मेदारी"],
  open: ["open", "show", "go to", "खोलो", "खोलें", "दिखाओ", "दिखाएं", "दिखाइए"],
};

// Words for each data domain, used by "who gives this data" questions. Order matters: specific first.
const DOMAINS: [string, string[]][] = [
  ["flood", ["drain", "flood", "नाला", "नाली", "बाढ़", "जलभराव"]],
  ["health", ["bed", "hospital", "ambulance", "बेड", "अस्पताल", "एम्बुलेंस"]],
  ["power", ["power", "electricity", "bijli", "बिजली"]],
  ["water", ["water", "pani", "पानी"]],
  ["air", ["air", "aqi", "pollution", "हवा", "प्रदूषण"]],
  ["weather", ["rain", "weather", "बारिश", "मौसम"]],
  ["transit", ["bus", "बस"]],
  ["waste", ["garbage", "waste", "कूड़ा", "कचरा"]],
  ["roads", ["road", "traffic", "सड़क", "सडक", "ट्रैफिक"]],
];

const SCREENS: [Extract<Intent, { kind: "open" }>["screen"], string[]][] = [
  ["alerts", ["alert", "alerts", "अलर्ट"]],
  ["data", ["open data", "data", "डेटा"]],
  ["help", ["help", "madad", "मदद"]],
  ["city", ["city", "शहर"]],
  ["home", ["home", "होम"]],
];

// A word must start a word in the question ("rain" must not match "drain", "बस" not "सबसे");
// endings are allowed ("सड़कें" matches "सड़क").
const has = (q: string, words: string[]) => words.some((w) => q.includes(` ${w.toLowerCase().replace(/\u093C/g, "")}`));
const findDomain = (q: string) => DOMAINS.find(([, w]) => has(q, w))?.[0];

export function findHospital(q: string): string | undefined {
  const n = normalize(q);
  return HOSPITALS.find((h) => has(n, h.aliases))?.id;
}

export function findArea(q: string): string | undefined {
  const n = normalize(q);
  return AREAS.find((a) => has(n, a.aliases))?.id;
}

export function parse(text: string): Intent {
  const q = normalize(text);
  if (!q.trim()) return { kind: "unknown" };

  if (has(q, W.open)) {
    const s = SCREENS.find(([, w]) => has(q, w));
    if (s) return { kind: "open", screen: s[0] };
  }
  if (has(q, W.who)) {
    const domain = findDomain(q);
    if (domain) return { kind: "who", domain };
  }
  const hospital = findHospital(q);
  if (hospital || has(q, W.beds)) return hospital ? { kind: "beds", hospital } : { kind: "beds" };
  if (has(q, W.emergency)) return { kind: "emergency" };
  if (has(q, W.hospital)) return { kind: "beds" };
  if (has(q, W.drains)) return { kind: "drains" };
  if (has(q, W.power)) {
    const area = findArea(q);
    return area ? { kind: "power", area } : { kind: "power" };
  }
  if (has(q, W.bus)) return { kind: "bus" };
  if (has(q, W.waste)) return { kind: "waste" };
  if (has(q, W.grievance)) return { kind: "grievance" };
  if (has(q, W.water)) return { kind: "water" };
  if (has(q, W.air)) return { kind: "air" };
  if (has(q, W.rain)) return { kind: "rain" };
  if (has(q, W.roads)) return { kind: "roads" };
  return { kind: "unknown" };
}
