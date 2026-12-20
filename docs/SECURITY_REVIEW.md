# Security review – My Kanpur (21 Dec 2026)

Code review by Claude of the web app, the Android build and the headers. This is not a penetration test or an audit by a CERT-In empanelled firm.

## What the app holds
No server, no accounts, no passwords. All data is demo data shipped with the app. On the phone it keeps only: language, theme, chosen door (resident/official), and the demo access requests + audit log (localStorage). Voice: the words go to the phone's own speech service (browser or Android); the app stores nothing.

## Fixed in this review
| # | Finding | Fix |
|---|---|---|
| 1 | `Permissions-Policy: microphone=()` (copied from RozanaPay) would block the mic on the hosted website, so voice would never work there | `microphone=(self)` |
| 2 | CSP only had `frame-ancestors` | Strict CSP: scripts only from the site, fonts only from Google Fonts, no outside connections, no plugins, `base-uri`/`form-action` self. Checked in a browser with the headers applied: 0 errors, font loads |
| 3 | Language button spoken name did not contain the visible word (Lighthouse) | Fixed |

## Checked, no problem found
- No `innerHTML`/`dangerouslySetInnerHTML`/`eval`; all text goes through React.
- Ask never navigates to a typed path: answers map to a fixed list of screens.
- Links are fixed (`tel:` numbers, jansunwai.up.gov.in).
- Stored access log is checked on load and falls back to the demo state if broken.
- Service worker caches only the site's own files; off inside the Android app.
- Android app permissions: INTERNET, RECORD_AUDIO, MODIFY_AUDIO_SETTINGS only. Debug build, not for Play.
- No secrets in the repo.

## Known, accepted for the prototype
- **Officials' side is not protected.** Anyone can pick the "official" door (demo entry, no password) and the check is on the phone only. Fine for demo data; before any real data, officials need a real login on a server, and access decisions must be made on that server.
- **react-router 6 advisories** (npm audit: 1 high, 3 moderate). They are about server rendering, open redirects through `redirect()`/backslash links and slow matching of very long paths. The app does no server rendering and never navigates to a user-typed path, so the real risk is low. Fix = React Router v7 upgrade (same plan as RozanaPay).
- Hindi speech recognition on Android normally uses Google's speech service, so spoken words leave the phone for that service (same as any voice keyboard).

## Before real use
Real login for officials (server side), VAPT by a CERT-In empanelled firm, privacy notice (DPDP Act), React Router v7.
