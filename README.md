# AquaOps — Environmental Intelligence & Compliance OS
### AI-Powered Operational Incident Intelligence for Industrial Wastewater Treatment Plants (ETP)

<div align="center">

[![Live Demo](https://img.shields.io/badge/Demo-Live_on_Vercel-38AFA0?style=for-the-badge&logo=vercel&logoColor=white)](https://aquaops-woad.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js_16.4-Turbopack-174F49?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org)
[![React 19](https://img.shields.io/badge/React_19-Modern_Architecture-174F49?style=for-the-badge&logo=react&logoColor=white)](https://react.dev)
[![TypeScript 5](https://img.shields.io/badge/TypeScript_5-Strict_Typing-38AFA0?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![DoE ECR 2023](https://img.shields.io/badge/Bangladesh_DoE-ECR_2023_Compliant-27845F?style=for-the-badge&logo=shield&logoColor=white)](https://doe.gov.bd)
[![ISO 14001](https://img.shields.io/badge/ISO_14001:2015-Audit_Ready-27845F?style=for-the-badge&logo=checkmarx&logoColor=white)](https://www.iso.org)
[![License](https://img.shields.io/badge/License-MIT-71847E?style=for-the-badge)](LICENSE)

**[Explore Live Demo](https://aquaops-woad.vercel.app)** • **[System Architecture](#-system-architecture)** • **[Core Modules](#-the-7-operational-pillars)** • **[DoE Standards](#-regulatory-compliance--discharge-bounds)** • **[Quickstart](#-getting-started--deployment)**

</div>

---

## 🌊 Executive Summary & Real-World Domain Context

**AquaOps** is an enterprise-grade operational intelligence and compliance operating system designed specifically for industrial **Effluent Treatment Plants (ETPs)** across the export-oriented textile and apparel wet-processing manufacturing clusters of **Bangladesh (Gazipur, Savar, Narayanganj, Chattogram)**.

As the world's second-largest garment exporter, Bangladesh's textile wet-processing sector (dyeing, washing, bleaching, finishing) generates over **100 million metric tons of complex industrial wastewater** annually. Traditional ETP operations face systemic operational failure modes:

| Traditional ETP Failure Mode | AquaOps Operational Intelligence Solution |
| :--- | :--- |
| **Delayed Wet-Lab Turnarounds:** Traditional bench testing takes 24–48 hours for COD/BOD₅ results, meaning biological upsets are discovered only after toxic discharge enters river basins. | **Continuous Multi-Probe Telemetry:** Sub-second online Modbus RTU telemetry monitoring with automatic sensor drift delta cross-checking against wet-lab titration benchmarks. |
| **Undetected Shock Loads:** Concentrated scouring/stripping batch dumps from dyehouses overwhelm equalization basins and wipe out activated sludge biomass. | **Predictive Upset & Alarm Triage:** Real-time multi-stage telemetry gateway that detects hydraulic and chemical surges at Stage 01 before downstream microbial damage occurs. |
| **Post-Incident Guesswork:** Plant engineers cannot reconstruct how or when an aeration basin dissolved oxygen (DO) collapsed. | **Synchronized Blackbox Flight Recorder:** High-frequency event buffer with variable-speed retrospective scrubber playback (`1x`, `4x`, `16x`) to reconstruct incident horizons. |
| **Audit Penalties & Plant Closures:** Department of Environment (DoE) inspectors levy heavy administrative penalties or order facility shut-downs for discharge violations. | **Closed-Loop CAPA & DoE Attestation:** End-to-end incident dossiers, statutory lab retesting gates, and tamper-evident Form 12 sign-off verification ledgers. |

---

## 🏛️ System Architecture

AquaOps connects industrial SCADA field instrumentation directly into an incident management lifecycle:

```mermaid
flowchart TD
    subgraph SENSORS ["Industrial Field Probes & SCADA (Modbus RS-485 / 4-20mA)"]
        S1["pH Transmitters (Station 01 Outfall)"]
        S2["Optical DO Sensors (Aeration Basin #02)"]
        S3["UV-Vis Spectrophotometer (COD/BOD₅)"]
        S4["Ultrasonic Sludge Blanket Probes (Lamella)"]
    end

    subgraph INGESTION ["AquaOps Telemetry Gateway"]
        GW["Telemetry Ingestion & Modbus Gateway"]
        QC["QA/QC Wet-Lab Calibration Engine"]
    end

    subgraph ENGINE ["Intelligence & Diagnostic Core"]
        ANOMALY["Real-Time Anomaly & Threshold Engine (DoE ECR 2023)"]
        BLACKBOX["Flight Recorder Circular Telemetry Buffer"]
        ROOTCAUSE["Multi-Hypothesis Causal Reasoning Engine (Ishikawa / 5-Why)"]
    end

    subgraph PLATFORM ["PureFlow™ Operational UX Modules"]
        M1["1. Command Center"]
        M2["2. Data Studio"]
        M3["3. Process Map"]
        M4["4. Incident Center"]
        M5["5. Flight Recorder"]
        M6["6. Investigation Studio"]
        M7["7. Resolution Center"]
    end

    subgraph COMPLIANCE ["Statutory Closeout & Regulatory Ledger"]
        CAPA["CAPA Work Order Remediation"]
        RETEST["Post-Remediation Lab Retest Gate"]
        DOE["DoE Bangladesh Form 12 Statutory Seal"]
    end

    SENSORS --> GW
    GW --> QC
    GW --> ANOMALY
    GW --> BLACKBOX
    ANOMALY --> PLATFORM
    BLACKBOX --> M5
    ANOMALY --> M4
    M4 --> ROOTCAUSE
    ROOTCAUSE --> M6
    M6 --> CAPA
    CAPA --> RETEST
    RETEST --> DOE
```

---

## ⚡ The 7 Operational Pillars

AquaOps is engineered around seven connected operational modules designed for control-room operators, lead environmental chemists, and plant directors:

```
┌─────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                    AQUAOPS MODULE TOPOLOGY                                      │
├───────────────────┬───────────────────┬───────────────────┬───────────────────┬─────────────────┤
│  COMMAND CENTER   │    DATA STUDIO    │    PROCESS MAP    │  INCIDENT CENTER  │ FLIGHT RECORDER │
│ Panoramic Sensor  │ Multi-Transmitter │ Industrial Twin   │ Real-time Triage  │ Synchronized    │
│ & Stage Health    │ & Wet-Lab Ledger  │ (Train A & B)     │ & Containment     │ Blackbox Scrubber│
├───────────────────┴───────────────────┴───────────────────┴───────────────────┴─────────────────┤
│                       INVESTIGATION STUDIO              │          RESOLUTION CENTER            │
│               5-Why & Causal Hypothesis Tree            │   CAPA Dispatch & DoE Sign-Off Ledger │
└─────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 1. Command Center (`/command-center` or `/`)
- **Panoramic Single-Row DoE Compliance Matrix:** 6 continuous real-time KPI cards (`pH`, `COD`, `BOD₅`, `TSS`, `DO`, `Color`) with bounded sparkline trajectories that never clip or wrap.
- **Treatment Train Sequence & Stage Telemetry:** Live flow status across all 6 treatment stages with active sensor probe health.
- **24-Hour Effluent Compliance Trajectory Canvas:** Interactive multi-parameter trend chart mapped against Bangladesh DoE statutory envelopes.
- **Active & Recent Incident Log:** Compact, high-density telemetry table with integrated modern pagination and instant drawer inspection.

### 2. Data Studio (`/data-studio`)
- **Online Transmitter Matrix:** Full SCADA sensor registry with Modbus register addresses, signal interfaces (4–20mA / RS-485), and calibration health.
- **Wet-Chemistry Benchmark Log:** Certified wet-lab titration records cross-checking online probe drift.
- **Transmitter Diagnostic Drawer:** Slide-over hardware diagnostic panel showing accuracy rating, last buffer date, and 1-click calibration verification.
- **CSV/Excel Historical Importer:** Drag-and-drop telemetry ingestion engine with automated exceedance detection.

### 3. Process Map (`/process-map`)
- **Industrial Process Topology (Train A & B):** Visual flow diagram mapping Equalization Tank ➔ Coagulation/Flocculation ➔ Primary Lamella ➔ Aeration Basins (Activated Sludge) ➔ Secondary Clarifiers & RAS/WAS ➔ Tertiary Polishing & Final Outfall.
- **Stage Deep-Dive Modals:** Inspect retention times (HRT), chemical dosing pumps (PAC/Polymer/Alkali), blower speeds, and dissolved oxygen saturation.

### 4. Incident Center (`/incidents`)
- **Alarm Triage & Priority Classification:** Critical P1, Warning P2, and Operational Advisory incident sorting.
- **Emergency Containment Protocol:** One-click containment interlocks (e.g., automated blower spin-up, influent valve throttling).
- **Modernized Incident Dossier Drawer:** 3-tab slide-over inspector featuring:
  - *Overview & Containment:* Non-clipping 2x2 metric grid, assigned chemist badge, and containment log.
  - *Sensor Telemetry & Limits:* SCADA transmitter tag, signal interface, and visual statutory limit gauge.
  - *Sequential Operational Audit Trail:* Time-stamped event nodes with operator sign-offs.

### 5. Flight Recorder (`/flight-recorder`)
- **Incident Blackbox Telemetry Buffer:** High-frequency event recorder capturing sensor telemetry leading up to and following operational breaches.
- **Synchronized Playback Scrubber:** Variable-speed timeline scrubber (`1x`, `4x`, `16x`) with play, pause, frame jump, and scrubber sync to specific SCADA alarms.
- **Chronological Event Feed:** High-density, compact event table with modern pagination and forensic blackbox drawer inspection.

### 6. Investigation Studio (`/investigation`)
- **Multi-Hypothesis Causal Engine:** Structured root-cause investigation board evaluating biological shock load, blower mechanical trip, chemical under-dosing, and hydraulic surges.
- **5-Why & Ishikawa Evidence Graph:** Interactive evidence nodes with confidence weighting, physical laboratory test results, and corroborating telemetry.
- **Formal Causal Synthesis:** Lock conclusions and convert findings directly into actionable CAPA work orders.

### 7. Resolution Center (`/resolution`)
- **CAPA Work Order Dispatch:** Corrective & Preventive Action ledger with priority assignments, responsible engineers, and statutory deadlines.
- **Statutory Retest Verification Gate:** Formal post-remediation laboratory retesting form verifying parameter compliance before closure.
- **Bangladesh DoE Form 12 Sign-Off:** Digital attestation seal certifying compliance under the Bangladesh Environmental Conservation Rules (ECR 2023).

---

## 🎨 PureFlow™ Design System & UX Philosophy

AquaOps features the **PureFlow™ Light-First Design System**, custom-built for high-stress industrial environmental control rooms where operators work continuous 8-hour shifts:

```
┌────────────────────────────────────────────────────────────────────────┐
│                      PUREFLOW™ DESIGN SYSTEM TOKENS                    │
├───────────────────┬───────────────────┬────────────────────────────────┤
│ TOKEN NAME        │ HEX CODE          │ FUNCTIONAL APPLICATION         │
├───────────────────┼───────────────────┼────────────────────────────────┤
│ Primary Brand     │ #174F49           │ Executive headers, active pills│
│ Primary Accent    │ #38AFA0           │ Secondary indicators, telemetry│
│ Soft Aqua         │ #B9DED3           │ Accent borders, tag backgrounds│
│ Sage Green        │ #779C87           │ Secondary labels, icons        │
│ Main Surface      │ #F6F9F8           │ Light-first dashboard canvas   │
│ Card Surface      │ #FFFFFF           │ Elevated metric cards, panels  │
│ Border Neutral    │ #E1EAE6           │ Hairline dividers, card borders│
│ Primary Text      │ #263B38           │ High-contrast readable headers │
│ Secondary Text    │ #71847E           │ Monospace metadata, subtitles  │
│ Semantic Critical │ #D45F5F           │ Statutory breaches, P1 alarms  │
│ Semantic Warning  │ #D69A36           │ Parameter drift, caution state │
│ Semantic Success  │ #27845F           │ DoE compliant, verified seals   │
│ Semantic Info     │ #438BB5           │ Telemetry interfaces, retests  │
└───────────────────┴───────────────────┴────────────────────────────────┘
```

### High Data Density UX Highlights
- **Compact Table Rows (48px):** Eliminated vertical bloat; tables use `py-2.5 px-3.5` padding, single-line text truncation (`truncate`), and native browser hover tooltips so entire operational rosters fit on one screen without endless scrolling.
- **Single-Row Responsive KPI Matrix:** Bounded SVG sparklines (`viewBox="0 0 70 24"`) that remain fully contained inside their cards without clipping.
- **Contextual Slide-Over Drawers:** Detail views open in smooth, right-side enterprise drawers (`size="xl"`) rather than jarring full-page redirects.
- **Interactive Multi-Page Controls:** Rows-per-page selection (`5 | 10 | 20`), live range counters (`Showing 1 to 5 of 24 records`), and deep teal active pills.

---

## 📜 Regulatory Compliance & Discharge Bounds

AquaOps enforces parameter bounds strictly based on **Bangladesh Environment Conservation Rules (ECR) 2023 (Schedule 12: Effluent Discharge Standards for Textile & Apparel Wet-Processing)**:

| Parameter | Unit | Bangladesh DoE ECR 2023 Limit | AquaOps Alarm Threshold | Sampling Method |
| :--- | :---: | :---: | :---: | :--- |
| **Effluent pH** | pH | `6.5 – 8.5` | `< 6.8` or `> 8.2` | Continuous Online Glass Electrode |
| **Chemical Oxygen Demand (COD)** | mg/L | `≤ 200.0` | `≥ 185.0` (Warning) / `≥ 200.0` (Critical) | Online UV-Vis / Closed Reflux Titrimetric |
| **Biochemical Oxygen Demand (BOD₅)** | mg/L | `≤ 50.0` | `≥ 42.0` (Warning) / `≥ 50.0` (Critical) | 5-Day Incubation @ 20°C (Standard 5210 B) |
| **Total Suspended Solids (TSS)** | mg/L | `≤ 100.0` | `≥ 85.0` (Warning) / `≥ 100.0` (Critical) | Optical Turbidity Transmitter / Gravimetric |
| **Biological Dissolved Oxygen (DO)** | mg/L | `≥ 2.00` (Aeration) | `≤ 2.20` (Warning) / `≤ 1.80` (Critical) | Luminescent Optical DO Probe |
| **True Color** | Pt-Co | `≤ 150.0` | `≥ 125.0` (Warning) / `≥ 150.0` (Critical) | Spectrophotometric @ 456 nm (Hazen Standard) |

---

## 🛠️ Technology Stack & Engineering Rigor

AquaOps is built on a cutting-edge, zero-compromise frontend engineering architecture:

- **Framework:** [Next.js 16.4.6](https://nextjs.org) with the **App Router** and **Turbopack** compiler.
- **UI Library:** [React 19.3.0](https://react.dev) utilizing Server/Client boundaries and `React.useSyncExternalStore` for flicker-free client hydration.
- **Type Safety:** 100% strict-mode [TypeScript 5](https://www.typescriptlang.org) with unified domain models across telemetry, alarms, and CAPA.
- **Styling Architecture:** [Tailwind CSS 4](https://tailwindcss.com) configured with semantic PureFlow™ design tokens.
- **Icons & Components:** [Lucide React](https://lucide.dev) with custom SVG process mapping.
- **Pre-Hydration Sanitization:** Built-in `<head>` DOM observer and root `suppressHydrationWarning` that neutralizes third-party browser extension attribute injections (`bis_skin_checked`, `bis_register`).
- **Static Site Generation:** 11 fully static prerendered production routes for sub-100ms time-to-first-byte (TTFB).

---

## 📂 Project Structure

```
AquaOps/
├── public/                       # Static public assets, icons, and SVG process glyphs
├── src/
│   ├── app/                      # Next.js App Router (11 Prerendered Routes)
│   │   ├── command-center/       # Supervisory control room view
│   │   ├── data-studio/          # Transmitters, wet-lab calibration, dataset upload
│   │   ├── flight-recorder/      # Blackbox replay scrubber & high-frequency event feed
│   │   ├── incidents/            # Incident triage, containment, and 3-tab dossier drawer
│   │   ├── investigation/        # Multi-hypothesis 5-Why causal reasoning engine
│   │   ├── process-map/          # 6-stage biological/physicochemical twin topology
│   │   ├── resolution/           # CAPA action tracking & DoE Form 12 sign-off ledger
│   │   ├── globals.css           # PureFlow design tokens, scrollbars, and fonts
│   │   ├── layout.tsx            # Root HTML shell with pre-hydration extension sanitizer
│   │   └── page.tsx              # Root route directing to Command Center
│   ├── components/
│   │   ├── dashboard/            # Command Center composite components
│   │   │   ├── command-center-view.tsx
│   │   │   ├── data-freshness-bar.tsx
│   │   │   ├── plant-overview.tsx
│   │   │   ├── recent-incidents-table.tsx
│   │   │   ├── telemetry-trend-chart.tsx
│   │   │   └── treatment-train-summary.tsx
│   │   ├── layout/               # Application Layout Shell
│   │   │   ├── breadcrumbs.tsx
│   │   │   ├── global-search-modal.tsx
│   │   │   ├── notification-panel.tsx
│   │   │   ├── shell-layout.tsx
│   │   │   ├── sidebar.tsx
│   │   │   ├── top-nav.tsx
│   │   │   └── user-profile-modal.tsx
│   │   └── ui/                   # PureFlow™ Atomic UI Components
│   │       ├── badge.tsx         # Severity badges, status dots, DoE compliance pills
│   │       ├── button.tsx        # Enterprise styled action buttons
│   │       ├── card.tsx          # PureFlow card primitives
│   │       ├── drawer.tsx        # Right-side accessible slide-over inspector drawer
│   │       ├── empty-state.tsx   # Environmental empty states
│   │       ├── error-state.tsx   # Critical alarm breach banners
│   │       ├── input.tsx         # Clean search inputs & styled selects
│   │       ├── loading-state.tsx # Pulse telemetry loading indicators
│   │       ├── metric-card.tsx   # Single-row non-clipping sparkline cards
│   │       ├── modal.tsx         # Accessible modal dialogs with backdrop blur
│   │       ├── pagination.tsx    # Reusable enterprise table pagination
│   │       ├── skeleton.tsx      # Shimmer loading skeletons
│   │       ├── table.tsx         # Compact-density data table primitives
│   │       ├── tabs.tsx          # Tabbed navigation switchers
│   │       └── toast-container.tsx # Toast alerts
│   ├── lib/
│   │   ├── mock-data.ts          # Realistic Bangladesh textile ETP telemetry
│   │   ├── navigation.ts         # Navigation items and route definitions
│   │   ├── store/
│   │   │   └── app-store.tsx     # Unified localStorage state management engine
│   │   └── utils.ts              # cn helper, formatters, and math calculations
│   └── types/
│       └── index.ts              # Strict TypeScript interfaces
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🚀 Getting Started & Deployment

### Prerequisites
- **Node.js:** `v20.x` or higher
- **Package Manager:** `npm` (v10+), `pnpm`, or `yarn`

### 1. Clone the Repository
```bash
git clone https://github.com/sanjidtalukder/AquaOps.git
cd AquaOps
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

### 4. Code Quality & Linting
```bash
npm run lint
```
AquaOps enforces zero ESLint warnings and zero TypeScript errors.

### 5. Production Build
```bash
npm run build
```
Generates the fully optimized Next.js static build using Turbopack across all 11 routes.

### 6. Production Preview
```bash
npm run start
```

---

## 🗺️ Product Roadmap

- [x] **Phase 1: PureFlow™ Light-First Design System** (Teal/Aqua industrial design language).
- [x] **Phase 2: 7 Connected Operational Pillars** (Command, Data Studio, Process Map, Incidents, Flight Recorder, Investigation, Resolution).
- [x] **Phase 3: High Data-Density UX** (Compact 48px table rows, multi-tab slide-over drawers, enterprise pagination).
- [x] **Phase 4: Zero-Flicker Pre-Hydration Sanitization** (Neutralized browser-extension attribute conflicts).
- [ ] **Phase 5: Native OPC-UA / MQTT Gateway Driver** (Direct hardware PLC bidirectional bridge).
- [ ] **Phase 6: Edge AI Neural Upset Prediction** (12-hour forward forecast for biological aeration collapse).
- [ ] **Phase 7: Mobile PWA Companion** (Real-time chemical dosing adjustments for floor operators).

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**AquaOps Environmental Intelligence** • Designed & Engineered with precision for the sustainable future of industrial manufacturing in Bangladesh.

</div>
