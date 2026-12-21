// DEMO city facts for the "Know your city" screen and voice answers.
// None of this is live. Hospital names are real so the voice search can be shown, but every
// number is an example and the app always says "demo" when it shows or speaks one.
// Real numbers need a data-sharing agreement with each department (see `owner`).

import type { Named } from "./catalogue.ts";
export type { Named };
export type Hospital = { id: string; name: Named; aliases: string[]; bedsFree: number; bedsTotal: number };
export type PowerCut = { area: string; from: string; to: string; reason: Named };
export type RoadClosure = { road: Named; reason: Named };

export const HOSPITALS: Hospital[] = [
  { id: "llr", name: { en: "LLR (Hallet) Hospital", hi: "एलएलआर (हैलट) अस्पताल" }, aliases: ["llr", "hallet", "hallett", "halat", "हैलट", "हैलेट", "एलएलआर", "लाला लाजपत राय", "gsvm", "medical college", "मेडिकल कॉलेज", "जीएसवीएम"], bedsFree: 18, bedsTotal: 1100 },
  { id: "ursula", name: { en: "Ursula Horsman Hospital", hi: "उर्सला अस्पताल" }, aliases: ["ursula", "urshala", "ursla", "horsman", "उर्सला", "उरसला"], bedsFree: 9, bedsTotal: 400 },
  { id: "kanshiram", name: { en: "Kanshiram Hospital", hi: "कांशीराम अस्पताल" }, aliases: ["kanshiram", "kashiram", "kanshi ram", "कांशीराम", "काशीराम"], bedsFree: 7, bedsTotal: 300 },
  { id: "kpm", name: { en: "KPM Hospital", hi: "केपीएम अस्पताल" }, aliases: ["kpm", "केपीएम"], bedsFree: 5, bedsTotal: 150 },
  { id: "lps", name: { en: "LPS Cardiology Institute", hi: "एलपीएस हृदय रोग संस्थान" }, aliases: ["lps", "cardiology", "hriday", "एलपीएस", "हृदय", "ह्रदय"], bedsFree: 3, bedsTotal: 250 },
];

/** Kanpur areas the app can recognise in a question (English and Hindi spellings). */
export const AREAS: { id: string; name: Named; aliases: string[] }[] = [
  { id: "kidwai", name: { en: "Kidwai Nagar", hi: "किदवई नगर" }, aliases: ["kidwai", "kidvai", "किदवई"] },
  { id: "govind", name: { en: "Govind Nagar", hi: "गोविंद नगर" }, aliases: ["govind nagar", "govindnagar", "govind", "गोविंद नगर", "गोविन्द नगर", "गोविंद"] },
  { id: "swaroop", name: { en: "Swaroop Nagar", hi: "स्वरूप नगर" }, aliases: ["swaroop", "swarup", "स्वरूप"] },
  { id: "kakadeo", name: { en: "Kakadeo", hi: "काकादेव" }, aliases: ["kakadeo", "kakadev", "काकादेव"] },
  { id: "kalyanpur", name: { en: "Kalyanpur", hi: "कल्याणपुर" }, aliases: ["kalyanpur", "कल्याणपुर"] },
  { id: "barra", name: { en: "Barra", hi: "बर्रा" }, aliases: ["barra", "बर्रा"] },
  { id: "panki", name: { en: "Panki", hi: "पनकी" }, aliases: ["panki", "पनकी"] },
  { id: "jajmau", name: { en: "Jajmau", hi: "जाजमऊ" }, aliases: ["jajmau", "जाजमऊ"] },
  { id: "shastri", name: { en: "Shastri Nagar", hi: "शास्त्री नगर" }, aliases: ["shastri", "शास्त्री"] },
  { id: "civil", name: { en: "Civil Lines", hi: "सिविल लाइंस" }, aliases: ["civil lines", "सिविल लाइन"] },
  { id: "naubasta", name: { en: "Naubasta", hi: "नौबस्ता" }, aliases: ["naubasta", "नौबस्ता"] },
  { id: "chakeri", name: { en: "Chakeri", hi: "चकेरी" }, aliases: ["chakeri", "चकेरी"] },
  { id: "shyam", name: { en: "Shyam Nagar", hi: "श्याम नगर" }, aliases: ["shyam nagar", "श्याम नगर"] },
  { id: "rawatpur", name: { en: "Rawatpur", hi: "रावतपुर" }, aliases: ["rawatpur", "रावतपुर"] },
  { id: "gwaltoli", name: { en: "Gwaltoli", hi: "ग्वालटोली" }, aliases: ["gwaltoli", "ग्वालटोली"] },
  { id: "arya", name: { en: "Arya Nagar", hi: "आर्य नगर" }, aliases: ["arya nagar", "आर्य नगर"] },
  { id: "harsh", name: { en: "Harsh Nagar", hi: "हर्ष नगर" }, aliases: ["harsh nagar", "हर्ष नगर"] },
  { id: "yashoda", name: { en: "Yashoda Nagar", hi: "यशोदा नगर" }, aliases: ["yashoda", "यशोदा"] },
  { id: "vikas", name: { en: "Vikas Nagar", hi: "विकास नगर" }, aliases: ["vikas nagar", "विकास नगर"] },
  { id: "azad", name: { en: "Azad Nagar", hi: "आज़ाद नगर" }, aliases: ["azad nagar", "आजाद नगर"] },
  { id: "fazalganj", name: { en: "Fazalganj", hi: "फ़ज़लगंज" }, aliases: ["fazalganj", "फजलगंज"] },
  { id: "juhi", name: { en: "Juhi", hi: "जूही" }, aliases: ["juhi", "जूही", "जुही"] },
  { id: "lalbangla", name: { en: "Lal Bangla", hi: "लाल बंगला" }, aliases: ["lal bangla", "लाल बंगला"] },
  { id: "bithoor", name: { en: "Bithoor", hi: "बिठूर" }, aliases: ["bithoor", "bithur", "बिठूर"] },
  { id: "nawabganj", name: { en: "Nawabganj", hi: "नवाबगंज" }, aliases: ["nawabganj", "नवाबगंज"] },
  { id: "sisamau", name: { en: "Sisamau", hi: "सीसामऊ" }, aliases: ["sisamau", "सीसामऊ"] },
];

export const POWER_CUTS: PowerCut[] = [
  { area: "kidwai", from: "14:00", to: "16:00", reason: { en: "line repair", hi: "लाइन मरम्मत" } },
  { area: "govind", from: "10:00", to: "12:00", reason: { en: "transformer work", hi: "ट्रांसफ़ॉर्मर का काम" } },
];

export const WATER_TIMES: Named = { en: "6–8 am and 6–8 pm", hi: "सुबह 6–8 और शाम 6–8" };
export const AIR = { aqi: 182, level: { en: "Moderate", hi: "मध्यम" } };
export const RAIN: Named = { en: "Light rain likely in the evening", hi: "शाम को हल्की बारिश संभव" };
export const ROADS: RoadClosure[] = [
  { road: { en: "Govindpuri old bridge", hi: "गोविंदपुरी पुराना पुल" }, reason: { en: "repair", hi: "मरम्मत" } },
  { road: { en: "Kalpi Road near Fazalganj", hi: "फ़ज़लगंज के पास कालपी रोड" }, reason: { en: "waterlogging", hi: "जलभराव" } },
  { road: { en: "Mall Road, one lane", hi: "माल रोड, एक लेन" }, reason: { en: "pipe work", hi: "पाइप का काम" } },
];

export const bedsFreeTotal = () => HOSPITALS.reduce((s, h) => s + h.bedsFree, 0);
export const areaById = (id: string) => AREAS.find((a) => a.id === id);

export const DRAINS: { drain: Named; levelPct: number }[] = [
  { drain: { en: "Govind Nagar drain", hi: "गोविंद नगर नाला" }, levelPct: 82 },
  { drain: { en: "Kidwai Nagar drain", hi: "किदवई नगर नाला" }, levelPct: 54 },
  { drain: { en: "Jajmau drain", hi: "जाजमऊ नाला" }, levelPct: 31 },
];
export const DRAIN_ALERT_PCT = 80;

export const BUSES: { route: string; stop: Named; minutes: number }[] = [
  { route: "1", stop: { en: "Bada Chauraha", hi: "बड़ा चौराहा" }, minutes: 6 },
  { route: "7", stop: { en: "Kanpur Central", hi: "कानपुर सेंट्रल" }, minutes: 11 },
];

export const WASTE: Named = { en: "Garbage van comes at 7–9 am in most wards", hi: "ज़्यादातर वार्डों में कूड़ा गाड़ी सुबह 7–9 बजे आती है" };

export const GRIEVANCES: { category: Named; count: number }[] = [
  { category: { en: "Blocked drains", hi: "नाली जाम" }, count: 46 },
  { category: { en: "Streetlights off", hi: "स्ट्रीट लाइट बंद" }, count: 31 },
  { category: { en: "Garbage not picked", hi: "कूड़ा नहीं उठा" }, count: 27 },
  { category: { en: "Potholes", hi: "सड़क में गड्ढे" }, count: 19 },
];

export const AQI_BY_AREA: { area: string; aqi: number }[] = [
  { area: "jajmau", aqi: 238 },
  { area: "panki", aqi: 205 },
  { area: "kidwai", aqi: 176 },
  { area: "civil", aqi: 121 },
];
