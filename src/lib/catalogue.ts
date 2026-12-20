// DEMO data exchange catalogue, modelled on the BIS Data Exchange Reference Architecture (2019 draft)
// and the City OS / City Intelligence Layer white paper (2023). Every value is an example, not live data.
// Doc references for each idea are listed in docs/DOCUMENT_MAP.md.

export type Named = { en: string; hi: string };

/** BIS DX 5.4.1 Table 4 policy labels. */
export type Label = "public" | "protected" | "private" | "confidential";
/** BIS DX Table 8 resource types. */
export type ResourceType = "file" | "table" | "message" | "messageStream" | "mediaStream";
/** City OS section 3 target domains, plus civic services residents asked for. */
export type Domain = "health" | "power" | "water" | "air" | "weather" | "transit" | "waste" | "flood" | "grievance" | "roads" | "safety";

export type Provider = { id: string; name: Named };
export type Dataset = {
  id: string;
  name: Named;
  description: Named;
  provider: string;
  domain: Domain;
  label: Label;
  type: ResourceType;
  /** Data model attributes with BIS core types (6.2). */
  attributes: { name: string; core: "Property" | "QuantitativeProperty" | "TimeProperty" | "GeoProperty" | "Relationship"; unit?: string }[];
  /** Resource interface path on the (demo) resource server. */
  api: string;
  updatedEveryMin: number;
};
export type Consumer = { id: string; name: Named; purpose: Named };

export const PROVIDERS: Provider[] = [
  { id: "cmo", name: { en: "Health Dept (CMO Kanpur Nagar)", hi: "स्वास्थ्य विभाग (CMO कानपुर नगर)" } },
  { id: "kesco", name: { en: "KESCO (electricity)", hi: "केस्को (बिजली)" } },
  { id: "jalkal", name: { en: "Jal Kal (water supply)", hi: "जलकल (पानी की सप्लाई)" } },
  { id: "knn", name: { en: "Kanpur Nagar Nigam", hi: "कानपुर नगर निगम" } },
  { id: "uppcb", name: { en: "UP Pollution Control Board", hi: "यूपी प्रदूषण नियंत्रण बोर्ड" } },
  { id: "imd", name: { en: "IMD (weather office)", hi: "IMD (मौसम विभाग)" } },
  { id: "traffic", name: { en: "Traffic Police Kanpur", hi: "ट्रैफ़िक पुलिस कानपुर" } },
  { id: "kctsl", name: { en: "City bus service (KCTSL)", hi: "सिटी बस सेवा (KCTSL)" } },
  { id: "police", name: { en: "Kanpur Police", hi: "कानपुर पुलिस" } },
];

export const DATASETS: Dataset[] = [
  {
    id: "hospital-beds", provider: "cmo", domain: "health", label: "public", type: "table", updatedEveryMin: 15, api: "/hospitals/beds",
    name: { en: "Free hospital beds", hi: "अस्पतालों में खाली बेड" },
    description: { en: "Free and total beds in government hospitals.", hi: "सरकारी अस्पतालों में खाली और कुल बेड।" },
    attributes: [{ name: "hospital", core: "Property" }, { name: "bedsFree", core: "QuantitativeProperty", unit: "beds" }, { name: "bedsTotal", core: "QuantitativeProperty", unit: "beds" }, { name: "location", core: "GeoProperty" }, { name: "observedAt", core: "TimeProperty" }],
  },
  {
    id: "power-shutdowns", provider: "kesco", domain: "power", label: "public", type: "table", updatedEveryMin: 60, api: "/power/shutdowns",
    name: { en: "Planned power cuts", hi: "तय बिजली कटौती" },
    description: { en: "Area, start, end and reason of planned power cuts.", hi: "तय बिजली कटौती का इलाका, शुरू, खत्म और कारण।" },
    attributes: [{ name: "area", core: "Property" }, { name: "from", core: "TimeProperty" }, { name: "to", core: "TimeProperty" }, { name: "reason", core: "Property" }],
  },
  {
    id: "water-schedule", provider: "jalkal", domain: "water", label: "public", type: "table", updatedEveryMin: 1440, api: "/water/schedule",
    name: { en: "Water supply times", hi: "पानी आने का समय" },
    description: { en: "Supply times by zone.", hi: "ज़ोन के हिसाब से पानी का समय।" },
    attributes: [{ name: "zone", core: "Property" }, { name: "morning", core: "TimeProperty" }, { name: "evening", core: "TimeProperty" }],
  },
  {
    id: "air-quality", provider: "uppcb", domain: "air", label: "public", type: "messageStream", updatedEveryMin: 15, api: "/environment/aqi/latest",
    name: { en: "Air quality sensors", hi: "हवा की गुणवत्ता के सेंसर" },
    description: { en: "AQI, PM2.5 and PM10 from city sensors.", hi: "शहर के सेंसरों से AQI, PM2.5 और PM10।" },
    attributes: [{ name: "aqi", core: "QuantitativeProperty" }, { name: "pm2p5", core: "QuantitativeProperty", unit: "µg/m³" }, { name: "pm10", core: "QuantitativeProperty", unit: "µg/m³" }, { name: "location", core: "GeoProperty" }, { name: "observedAt", core: "TimeProperty" }],
  },
  {
    id: "weather-forecast", provider: "imd", domain: "weather", label: "public", type: "table", updatedEveryMin: 180, api: "/weather/forecast",
    name: { en: "Weather forecast", hi: "मौसम का अनुमान" },
    description: { en: "Rain chance and temperature for the next 24 hours.", hi: "अगले 24 घंटे में बारिश की संभावना और तापमान।" },
    attributes: [{ name: "rainChance", core: "QuantitativeProperty", unit: "%" }, { name: "tempMax", core: "QuantitativeProperty", unit: "°C" }, { name: "validFrom", core: "TimeProperty" }],
  },
  {
    id: "drain-levels", provider: "knn", domain: "flood", label: "public", type: "messageStream", updatedEveryMin: 10, api: "/flood/drain-levels/latest",
    name: { en: "Storm-water drain levels", hi: "बरसाती नालों का जलस्तर" },
    description: { en: "Water level in main drains, for flood alerts.", hi: "मुख्य नालों में पानी का स्तर, बाढ़ अलर्ट के लिए।" },
    attributes: [{ name: "drain", core: "Property" }, { name: "levelPct", core: "QuantitativeProperty", unit: "%" }, { name: "location", core: "GeoProperty" }, { name: "observedAt", core: "TimeProperty" }],
  },
  {
    id: "road-closures", provider: "traffic", domain: "roads", label: "public", type: "table", updatedEveryMin: 30, api: "/roads/closures",
    name: { en: "Road closures and diversions", hi: "बंद सड़कें और डायवर्ज़न" },
    description: { en: "Closed roads and reason.", hi: "बंद सड़कें और कारण।" },
    attributes: [{ name: "road", core: "Property" }, { name: "reason", core: "Property" }, { name: "location", core: "GeoProperty" }],
  },
  {
    id: "bus-positions", provider: "kctsl", domain: "transit", label: "public", type: "messageStream", updatedEveryMin: 1, api: "/publictransit/eta",
    name: { en: "City bus arrival times", hi: "सिटी बस आने का समय" },
    description: { en: "Bus positions turned into arrival times at stops.", hi: "बस की जगह से स्टॉप पर आने का समय।" },
    attributes: [{ name: "routeId", core: "Property" }, { name: "position", core: "GeoProperty" }, { name: "eta", core: "TimeProperty" }],
  },
  {
    id: "waste-collection", provider: "knn", domain: "waste", label: "public", type: "table", updatedEveryMin: 1440, api: "/waste/schedule",
    name: { en: "Garbage van timings", hi: "कूड़ा गाड़ी का समय" },
    description: { en: "Door-to-door collection time by ward.", hi: "वार्ड के हिसाब से घर-घर कूड़ा उठाने का समय।" },
    attributes: [{ name: "ward", core: "Property" }, { name: "time", core: "TimeProperty" }],
  },
  {
    id: "grievances-ward", provider: "knn", domain: "grievance", label: "protected", type: "table", updatedEveryMin: 1440, api: "/grievance/top-by-ward",
    name: { en: "Top complaints by ward", hi: "वार्ड के हिसाब से मुख्य शिकायतें" },
    description: { en: "Counts of complaints by ward and type (no names).", hi: "वार्ड और प्रकार के हिसाब से शिकायतों की गिनती (नाम नहीं)।" },
    attributes: [{ name: "ward", core: "Property" }, { name: "category", core: "Property" }, { name: "count", core: "QuantitativeProperty" }],
  },
  {
    id: "ambulance-positions", provider: "cmo", domain: "health", label: "private", type: "messageStream", updatedEveryMin: 1, api: "/health/ambulance/positions",
    name: { en: "Ambulance positions (108)", hi: "एम्बुलेंस की जगह (108)" },
    description: { en: "Live position of ambulances. Only for approved control rooms.", hi: "एम्बुलेंस की लाइव जगह। सिर्फ़ मंज़ूर कंट्रोल रूम के लिए।" },
    attributes: [{ name: "vehicleId", core: "Property" }, { name: "position", core: "GeoProperty" }, { name: "observedAt", core: "TimeProperty" }],
  },
  {
    id: "cctv-junctions", provider: "police", domain: "safety", label: "confidential", type: "mediaStream", updatedEveryMin: 0, api: "/media/cctv/junctions",
    name: { en: "Junction CCTV video", hi: "चौराहों के CCTV वीडियो" },
    description: { en: "Video streams. Never shared without a written order.", hi: "वीडियो स्ट्रीम। लिखित आदेश के बिना कभी साझा नहीं।" },
    attributes: [{ name: "cameraId", core: "Property" }, { name: "location", core: "GeoProperty" }, { name: "stream", core: "Property" }],
  },
];

export const CONSUMERS: Consumer[] = [
  { id: "bus-app", name: { en: "Bus timing app (demo developer)", hi: "बस टाइमिंग ऐप (डेमो डेवलपर)" }, purpose: { en: "Show bus arrival times to riders", hi: "यात्रियों को बस का समय दिखाना" } },
  { id: "ward-ngo", name: { en: "Clean ward NGO (demo)", hi: "स्वच्छ वार्ड NGO (डेमो)" }, purpose: { en: "Track complaint trends in its wards", hi: "अपने वार्डों में शिकायतों का रुझान देखना" } },
  { id: "control-room", name: { en: "City control room (demo)", hi: "शहर कंट्रोल रूम (डेमो)" }, purpose: { en: "Send the nearest ambulance in floods", hi: "बाढ़ में सबसे नज़दीकी एम्बुलेंस भेजना" } },
  { id: "ad-company", name: { en: "Advertising company (demo)", hi: "विज्ञापन कंपनी (डेमो)" }, purpose: { en: "Count people at junctions for ads", hi: "विज्ञापन के लिए चौराहों पर लोग गिनना" } },
];

export const LABELS: Label[] = ["public", "protected", "private", "confidential"];
export const providerById = (id: string) => PROVIDERS.find((p) => p.id === id);
export const datasetById = (id: string) => DATASETS.find((d) => d.id === id);
export const consumerById = (id: string) => CONSUMERS.find((c) => c.id === id);
/** BIS DX 7.4: items with no policy (public) are served without consent; others need the provider's consent. */
export const needsConsent = (label: Label) => label !== "public";
