# My Kanpur (मेरा कानपुर)

A phone-first city app for **Kanpur residents** and **officials**, built only from two public documents:
the BIS Data Exchange Reference Architecture (2019 draft) and the City OS / City Intelligence Layer white paper (2023).
Same look and checks as the RozanaPay app (`daily-flow`).

**Prototype. Demo data. Not an official government app.**

- Residents: Know your city (free hospital beds per hospital, power cuts, water times, air, weather, closed roads, drain levels, next bus, garbage van, top complaints), alerts with safety tips, open data, emergency numbers, voice questions in Hindi/English.
- Officials: data catalogue with sharing labels, access requests (approve / reject / take back), audit log, service status, insights.

See `docs/DOCUMENT_MAP.md` for which document point each part comes from.

## Run

```bash
npm ci
npm run dev        # http://localhost:8080
npm test           # unit tests (node:test)
npm run typecheck
npm run build && npm run preview   # http://localhost:4173
npm run check:flow                 # browser flow test (needs preview running + Playwright)
npm run check:screens              # screenshots of every screen + accessibility scan (axe-core)
```

## Android test app (APK)
GitHub builds it (`.github/workflows/android.yml`, Capacitor 8, copied from RozanaPay). Every PR gets the APK as a build artifact; every change on `main` puts `My-Kanpur-test.apk` on the **android-test** release page. Install it on a phone (allow "install unknown apps"). In the app, voice uses Android's own speech service and voice (`@capacitor-community/speech-recognition`, `text-to-speech`), because the Android WebView has no Web Speech API. Icons/splash: `native-res/android/res/` (made with `@capacitor/assets` from the purple node icon).

## Website link (Cloudflare, same as RozanaPay)
`wrangler.jsonc` is ready. In the Cloudflare dashboard: Workers & Pages → Create → Import a repository → `scos-app`, build command `npm run build`, deploy command `npx wrangler deploy`. Every change on `main` then deploys to `https://my-kanpur.<your-subdomain>.workers.dev`.
