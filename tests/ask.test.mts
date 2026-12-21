// Voice / typed questions are read on the phone by word lists (Hindi, English, Hinglish).
import { test } from "node:test";
import assert from "node:assert/strict";
import { parse, normalize } from "../src/lib/ask.ts";
import { answer } from "../src/lib/ask-answer.ts";

const cases: [string, object][] = [
  ["LLR में कितने बेड खाली हैं", { kind: "beds", hospital: "llr" }],
  ["How many beds are free in LLR?", { kind: "beds", hospital: "llr" }],
  ["hallet hospital me bed", { kind: "beds", hospital: "llr" }],
  ["उर्सला अस्पताल में बेड", { kind: "beds", hospital: "ursula" }],
  ["kanshiram hospital beds", { kind: "beds", hospital: "kanshiram" }],
  ["कितने बेड खाली हैं", { kind: "beds" }],
  ["free beds", { kind: "beds" }],
  ["अस्पताल", { kind: "beds" }],
  ["KPM", { kind: "beds", hospital: "kpm" }],
  ["आज बिजली कब कटेगी", { kind: "power" }],
  ["power cut today", { kind: "power" }],
  ["किदवई नगर में बिजली कब जाएगी", { kind: "power", area: "kidwai" }],
  ["When is the power cut in Kidwai Nagar?", { kind: "power", area: "kidwai" }],
  ["panki me light kab aayegi", { kind: "power", area: "panki" }],
  ["पानी कब आएगा", { kind: "water" }],
  ["water supply time", { kind: "water" }],
  ["हवा कैसी है", { kind: "air" }],
  ["AQI today", { kind: "air" }],
  ["air quality", { kind: "air" }],
  ["क्या आज बारिश होगी", { kind: "rain" }],
  ["will it rain", { kind: "rain" }],
  ["कौन सी सड़कें बंद हैं", { kind: "roads" }],
  ["Which roads are closed?", { kind: "roads" }],
  ["traffic jam", { kind: "roads" }],
  ["नाले में कितना पानी है", { kind: "drains" }],
  ["drain level", { kind: "drains" }],
  ["बाढ़ का खतरा", { kind: "drains" }],
  ["अगली बस कब आएगी", { kind: "bus" }],
  ["when is the next bus", { kind: "bus" }],
  ["कूड़ा गाड़ी कब आएगी", { kind: "waste" }],
  ["garbage van time", { kind: "waste" }],
  ["सबसे ज़्यादा शिकायत", { kind: "grievance" }],
  ["top complaints", { kind: "grievance" }],
  ["एम्बुलेंस का नंबर", { kind: "emergency" }],
  ["emergency numbers", { kind: "emergency" }],
  ["police helpline", { kind: "emergency" }],
  ["बिजली का डेटा कौन देता है", { kind: "who", domain: "power" }],
  ["who handles drains", { kind: "who", domain: "flood" }],
  ["which department gives water data", { kind: "who", domain: "water" }],
  ["show alerts", { kind: "open", screen: "alerts" }],
  ["अलर्ट दिखाओ", { kind: "open", screen: "alerts" }],
  ["open data खोलो", { kind: "open", screen: "data" }],
  ["मदद खोलो", { kind: "open", screen: "help" }],
  ["hello", { kind: "unknown" }],
  ["", { kind: "unknown" }],
  // Pilot-ready additions: Hinglish, more areas and hospital names
  ["medical college me kitne bed khali hai", { kind: "beds", hospital: "llr" }],
  ["उरसला में बेड", { kind: "beds", hospital: "ursula" }],
  ["naubasta me light kab aayegi", { kind: "power", area: "naubasta" }],
  ["चकेरी में बिजली कटौती", { kind: "power", area: "chakeri" }],
  ["yashoda nagar bijli", { kind: "power", area: "yashoda" }],
  ["kesco current kab aayega", { kind: "power" }],
  ["aaj hawa kaisi hai", { kind: "air" }],
  ["pradushan kitna hai", { kind: "air" }],
  ["aaj garmi hai kya", { kind: "rain" }],
  ["आज ठंड कितनी है", { kind: "rain" }],
  ["paani supply kab hogi", { kind: "water" }],
  ["jalkal ka pani", { kind: "water" }],
  ["nala bhar gaya kya", { kind: "drains" }],
  ["kuda gadi kab aayegi", { kind: "waste" }],
  ["shikayat kaise kare", { kind: "grievance" }],
  ["damkal ka number", { kind: "emergency" }],
  ["sadak band hai kya", { kind: "roads" }],
  ["आगे का रास्ता", { kind: "roads" }],
];

for (const [q, want] of cases) {
  test(`parse: ${q || "(empty)"}`, () => assert.deepEqual(parse(q), want));
}

test("'rain' never matches inside 'drain'", () => {
  assert.equal(parse("drains blocked").kind, "drains");
});

test("nukta is ignored", () => {
  assert.equal(normalize("ज़िम्मेदार"), normalize("जिम्मेदार"));
});

test("every understood answer opens a screen; city numbers always say demo", () => {
  for (const [q] of cases) {
    const intent = parse(q);
    const a = answer(intent);
    if (intent.kind === "unknown") { assert.equal(a.understood, false); continue; }
    assert.ok(a.route?.startsWith("/"), q);
    assert.ok(a.text && !a.text.includes("{"), `unfilled placeholder: ${a.text}`);
    if (a.route!.startsWith("/city")) assert.match(a.text, /डेमो|demo/i, q);
  }
});

test("specific hospital answer names that hospital and its number", () => {
  const a = answer({ kind: "beds", hospital: "llr" });
  assert.match(a.text, /18/);
  assert.match(a.text, /एलएलआर|LLR/);
});
