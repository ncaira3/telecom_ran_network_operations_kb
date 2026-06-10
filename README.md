# Telecom RAN Network Operations Knowledge Base

An interactive training platform for 5G, LTE, IMS, and O-RAN procedures — built to onboard engineers who are new to telecom.

## What's inside

### 84 Call Flows
Complete 3GPP signalling procedures visualised as interactive sequence diagrams with step-by-step playback:
- **5G NR**: Registration, PDU sessions, handovers, authentication, advanced features (NSSAA, ATSSS, V2X, NB-IoT)
- **IMS / VoLTE**: Registration, MO/MT calls, conference, hold, transfer, emergency, SMS
- **LTE EPC**: Attach, TAU, X2/S1 handover, CSFB, SRVCC, bearer management
- **RAN Procedures**: RACH, RRC, EN-DC, beam management, carrier aggregation
- **O-RAN**: E2 node setup, xApp subscription, A1 policy, energy saving, Open Fronthaul
- **End-to-End Flows**: Complete 5G voice call, data session, Wi-Fi calling, SMS journey, VoLTE+SRVCC

### RAN Operations Module
Reference content for network engineers:
- **Network Elements**: Hierarchy (Region → Cluster → Site → Sector → Cell → Carrier) with SVG diagrams, operational workflows, and KPIs per level
- **KPI Library**: 65+ LTE/5G KPIs with formulas, thresholds, root causes, and investigation steps
- **RF Fundamentals**: 30+ RF concepts (RSRP, SINR, MIMO, path loss, beamforming, SON)
- **Optimization Playbook**: 12 common RAN problems with step-by-step investigation guides
- **O-RAN Architecture**: WG1–WG11 reference, E2 Service Models (KPM/RC/NI/CCC), xApp/rApp use cases
- **RF Calculators**: Link budget, path loss (FSPL/Hata/COST-231/3GPP), Shannon capacity, NR throughput, noise figure

### 5G Academy (Training Layer)
- **Learn Mode**: Click any node in a call flow to open a concept card (plain English + analogy + LTE equivalent)
- **Learning Tracks**: 5 curated paths from "Zero to 5G" to "RAN Deep Dive"
- **AI Tutor**: GPT-4o powered Q&A with context about the current flow
- **Protocol Stack Panel**: Click any interface badge to see full protocol stack (NGAP/SCTP/IP, SIP/TLS, eCPRI, etc.)

## Tech Stack

- **React 18 + TypeScript** — Vite build system
- **Inline SVG** — all diagrams and sequence visualisations (no charting libraries)
- **OpenAI API** — AI Tutor (GPT-4o, requires `VITE_OPENAI_API_KEY`)
- **Pure CSS-in-JS** — dark theme, no Tailwind/CSS frameworks

## Getting Started

```bash
npm install
npm run dev          # starts on http://localhost:5190
```

### AI Tutor (optional)

Create `.env.local` in the project root:
```
VITE_OPENAI_API_KEY=sk-...
```

## Specifications covered

3GPP TS 23.502 · TS 23.401 · TS 23.228 · TS 23.216 · TS 33.501 · TS 38.331 · TS 38.321 · TS 24.229 · TS 29.244 · TS 32.291

O-RAN Alliance: WG1–WG11 · E2AP · E2SM-KPM · E2SM-RC · E2SM-CCC · A1AP · O1 · O2 · Open Fronthaul 7.2x

---

Built with [Claude Code](https://claude.ai/claude-code).
