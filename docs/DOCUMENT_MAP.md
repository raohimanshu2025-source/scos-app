# What in the app comes from which document

My Kanpur is built **only** from two public documents:

- **BIS** = *Unified Data Exchange Reference Architecture*, Bureau of Indian Standards, 2019 draft (point ids BIS-xx follow the 162-point list used for the City Data Portal in `SCOS-Claude/cityos-dx/docs/requirements.json`).
- **COS** = *City Operating System (COS) and City Intelligence Layer (CIL)* white paper, 2023 (point ids COS-xx, same list).

All data in the app is **demo data**. Nothing is live, nothing is official.

| App part | What it does | Document points |
|---|---|---|
| Two doors (resident / official) | Consumers vs providers of city data | BIS-07, BIS-17, BIS-18 (Table 1 roles) |
| Know your city (10 tiles) and City screen | Residents see data the departments publish: beds, power cuts, water, air, weather, roads, drains, buses, garbage, complaints | COS-06 (service delivery layer: citizen apps), COS-16 to COS-21 (air, transit, solid waste, flood, weather, grievance), BIS-16 (open data through open APIs) |
| Real weather + air (Open-Meteo) | First real outside source: a public open API read by the app, shown with its source, time and licence; falls back to demo if unreachable | BIS-16 (open data through open APIs), COS-16 (air), COS-20 (weather). Model estimate, not a department feed, so it does not test the data exchange itself |
| City lifelines board (Home) | 8 lifelines coloured green/yellow/red/grey from the demo data by fixed rules (`src/lib/lifelines.ts`) | NOT from the two documents: owner's choice (21 Dec 2026), style of FEMA Community Lifelines (Incident Stabilization Guide 2019; Water Systems lifeline added 2023). Display only; uses COS-06 citizen view of existing datasets |
| App basics for a pilot: first-open guide, offline notice, install button, sources and privacy page, fixed test signing key | Usability for residents; not document features | COS-06 (citizen app, service delivery layer) |
| "From: department" line on every item | The custodian (provider) of each dataset is named | BIS-01, BIS-17 |
| Alerts + alert detail | Alerts derived from a dataset by a rule in the intelligence layer; a person checks before sending | COS-02, COS-06, COS-16 (air alerts), COS-19 (flood alerts, drain levels) |
| Open data (resident) / Catalogue (official) | List, search (Hindi + English, department), filter by label | BIS-01, BIS-27, BIS-34, BIS-42, BIS-98 |
| Dataset page | Provider, sharing label and meaning, resource type, data model attributes with core types, open API path, update rate | BIS-43, BIS-45, BIS-61, BIS-72 (Table 4 labels), BIS-85/87 (core types), BIS-90 (data model), BIS-92 (access object), BIS-94 (Table 8 types) |
| Residents see only public items | Protected / private / confidential items are hidden from residents and blocked by route | BIS-61, BIS-73, BIS-99 |
| Access requests (official) | Apps ask for protected data; the provider approves or rejects; approved access can be taken back | BIS-02, BIS-14, BIS-30, BIS-99 (consent), BIS-100 (revoke) |
| Audit log | Every request and decision is logged with time | BIS-05, BIS-11, BIS-68, BIS-77 |
| Confidential warning | Confidential items need a written order | BIS-72 (Table 4) |
| Service status card | Catalogue, permission service, data server status | BIS-79 (status page). **Demo only, not measured.** |
| Insights (official) | AQI hotspots, drain levels, top complaints, datasets by label | COS-02, COS-16, COS-19, COS-21, COS-30 (dashboards for officials) |
| Ask by voice / text | Hindi/English questions read on the phone by fixed word lists, answer spoken, matching screen opens | COS-29 (natural language querying). No AI. |

## Not from the documents (added for residents)

- Emergency numbers 112, 101, 108 and complaint channels 1912, 1076, jansunwai.up.gov.in (public numbers).
- Safety tips on alerts.

## What is NOT built (be honest when showing it)

- No real data exchange server, no certificates, tokens or mTLS here (the City Data Portal server covers those).
- Access decisions are stored only on the phone (localStorage).
- No live feeds. Hospital names are real; their bed numbers are examples and the app says "demo" every time.
