# CLAUDE.md – My Kanpur

Read this before changing anything.

## What this is
My Kanpur (मेरा कानपुर) is a phone-first PWA for Kanpur residents (main users) and officials. It is built ONLY from two documents:
BIS Data Exchange Reference Architecture (2019 draft) and City OS / City Intelligence Layer white paper (2023).
Do NOT add anything from the owner's thesis (SCOS incidents, dependency map, cascade prediction, Delphi) unless the owner asks. They will add that later.

Look and checks copy the RozanaPay app (repo `raohimanshu2025-source/daily-flow`): same colour tokens, Plus Jakarta Sans, gradients, floating bottom menu, Hindi first + English switch, dark mode.

## Rules
1. Prototype with demo data. Never write live, official, certified or government-approved. The demo banner stays on every screen.
2. Every city number is demo; any spoken or shown number says "demo". Hospital names are real, counts are examples.
   Only exception (owner chose 21 Dec 2026): weather + air from Open-Meteo (`src/lib/real-feed.ts`), shown as "real estimate" with source and time, model estimate (not CPCB), approximate AQI. If the fetch fails they fall back to demo, marked demo. Area AQI values stay demo.
3. No logos or emblems of any government body.
4. Every user-visible string in Hindi and English in `src/lib/i18n.ts` (one line per key). Data names are `{en, hi}` pairs.
5. No text under 11 px; tap targets at least 44 px (`min-h-11`, `w-11 h-11`); zoom allowed. Use colour tokens, not hex.
6. Small coloured text fails contrast: chips use tinted background + border + `text-foreground`; small links use `text-link`.
7. Residents see only `public` datasets; `/access` and `/insights` are officials only.
8. Ask (voice/text) is fixed word lists on the phone, no AI, nothing stored. Add tests in `tests/ask.test.mts` for new phrases.
9. When you add a feature, add its document points to `docs/DOCUMENT_MAP.md`.
10. City lifelines board (`src/lib/lifelines.ts`, Home): FEMA Community Lifelines style, owner's choice 21 Dec 2026, outside the two documents. Display only, demo, fixed rules; grey = no data. No thesis content in it.

## Map
- `src/pages/` Welcome, Home (both roles), Alerts, AlertDetail, City, Data, DatasetDetail, Access, Insights, Help, Ask
- `src/lib/catalogue.ts` providers, datasets (labels, types, attributes), consumers
- `src/lib/city-data.ts` demo values; `src/lib/alerts.ts` demo alerts; `src/lib/access-store.ts` consent + audit (localStorage)
- `src/lib/ask.ts` question reader; `src/lib/ask-answer.ts` answers; `src/lib/speech.ts` voice in/out
- `checks/` Playwright flow test and screenshot + axe scan

## Checks before a PR
`npm test`, `npm run typecheck`, `npm run build`, then `npm run preview` + `npm run check:flow` + `npm run check:screens` (0 axe violations).

## Android app
`capacitor.config.ts` (appId `in.mykanpur.prototype`), `.github/workflows/android.yml` builds a debug APK (artifact on PRs, "android-test" release on main). `android/` is generated in CI, not committed. Speech in `src/lib/speech.ts` switches to the native plugins when `Capacitor.isNativePlatform()`. The service worker is off in the app.
