# AquaOps — ETP Incident Intelligence Platform
## Phase 01: Frontend Foundation & Industrial Design System

AquaOps is an industrial-grade Effluent Treatment Plant (ETP) Incident Intelligence Platform engineered specifically for the textile and wet-processing apparel manufacturing industries in Bangladesh (Gazipur, Savar, Narayanganj industrial clusters).

The platform equips ETP environmental engineers, process chemists, and plant managers to monitor multi-stage treatment trains, detect abnormal chemical/biological upsets, reconstruct incidents using high-fidelity telemetry, execute containment protocols, and track regulatory compliance with the Department of Environment (DoE) Bangladesh Environmental Conservation Rules (ECR 2023).

---

## 🎨 Design System & Visual Identity

Engineered as a professional industrial operations control room interface:
- **Base Background:** Deep Navy & Graphite (`#0B1017` / `#101926` / `#152233`) with subtle CAD grid and dot overlays.
- **Primary Telemetry Accents:** High-visibility Cyan & Aqua (`#06B6D4` / `#22D3EE` / `#00E5FF`).
- **Verified / Compliant States:** Industrial Emerald (`#10B981` / `#34D399`).
- **Warning / Parameter Drift:** Alert Amber (`#F59E0B` / `#FBBF24`).
- **Critical Breaches / Alarms:** High-Priority Incident Red (`#EF4444` / `#F87171`).
- **Telemetry Typography:** Monospaced data displays (`font-telemetry`) for unambiguous readouts under control-room lighting.

---

## 🏗️ Project Architecture & Directory Layout

```
AquaOps/
├── public/                       # Static public assets
├── src/
│   ├── app/                      # Next.js App Router routes
│   │   ├── command-center/       # Supervisory Command Center view
│   │   ├── data-studio/          # Multi-probe sensor & lab QA/QC registers
│   │   ├── flight-recorder/      # Blackbox telemetry scrubber & historical playback
│   │   ├── incidents/            # Alarm triage & breach dossier management
│   │   ├── investigation/        # Multi-hypothesis causal graph & evidence weighting
│   │   ├── process-map/          # 6-stage unit operations topology diagram
│   │   ├── resolution/           # CAPA action tracker & Bangladesh DoE sign-off
│   │   ├── globals.css           # Industrial dark tokens & scanlines
│   │   ├── layout.tsx            # Global layout embedding the responsive shell
│   │   └── page.tsx              # Root entrypoint (renders Command Center)
│   ├── components/
│   │   ├── common/               # Shared domain helpers
│   │   ├── dashboard/            # Command Center composite components
│   │   │   ├── command-center-view.tsx
│   │   │   ├── data-freshness-bar.tsx
│   │   │   ├── plant-overview.tsx
│   │   │   ├── recent-incidents-table.tsx
│   │   │   ├── telemetry-trend-chart.tsx
│   │   │   └── treatment-train-summary.tsx
│   │   ├── layout/               # Application Shell
│   │   │   ├── breadcrumbs.tsx
│   │   │   ├── notification-panel.tsx
│   │   │   ├── shell-layout.tsx
│   │   │   ├── sidebar.tsx
│   │   │   ├── top-nav.tsx
│   │   │   └── user-profile-modal.tsx
│   │   └── ui/                   # Atomic Reusable Design System Primitives
│   │       ├── badge.tsx         # StatusIndicator, StatusDot, SeverityBadge
│   │       ├── button.tsx        # CVA-styled industrial buttons
│   │       ├── card.tsx          # Industrial dark surface cards with accent borders
│   │       ├── empty-state.tsx   # Control-room themed empty states
│   │       ├── error-state.tsx   # Alarm banners & error fallback blocks
│   │       ├── input.tsx         # Inputs, SearchInput, Select dropdowns
│   │       ├── loading-state.tsx # Pulse telemetry loading indicator
│   │       ├── metric-card.tsx   # Telemetry metric cards with sparkline & threshold
│   │       ├── modal.tsx         # Accessible dialog window with ESC / backdrop
│   │       ├── skeleton.tsx      # Telemetry shimmer skeletons
│   │       ├── table.tsx         # Dense monospace data tables
│   │       └── tabs.tsx          # Industrial switcher tabs
│   ├── lib/
│   │   ├── mock-data.ts          # Realistic Bangladesh textile ETP telemetry
│   │   ├── navigation.ts         # Navigation configuration & badge mappings
│   │   └── utils.ts              # cn helper, number/date formatters
│   └── types/
│       └── index.ts              # Strict TypeScript models & interfaces
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🚦 Navigation & Functional Modules

| Route | Module | Purpose |
|---|---|---|
| `/` or `/command-center` | **Command Center** | Supervisory overview, compliance index, 24h trajectory chart, KPI telemetry cards, treatment train health, active incident log |
| `/data-studio` | **Data Studio** | Multi-sensor online register, wet-lab bench chemistry logs, drift verification modal, calibration tracking |
| `/process-map` | **Process Map** | 6-stage biological/physicochemical treatment train topology, pump states, basin levels, stage telemetry modal |
| `/incidents` | **Incident Center** | Critical P1 / Warning P2 triage, containment checklists, parameter breach dossiers, manual alarm dispatch modal |
| `/flight-recorder` | **Flight Recorder** | Continuous blackbox telemetry buffer with playback controls (`1x`, `4x`, `16x`), time scrubber, parameter frame inspection |
| `/investigation` | **Investigation** | Hypothesis reasoning tree, causal likelihood weights, evidence nodes, incident correlation |
| `/resolution` | **Resolution** | Corrective & Preventive Actions (CAPA) tracker, Bangladesh DoE ECR 2023 compliance verification attestation |

---

## ⚙️ Build & Verification Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run TypeScript and production build verification
npm run build

# Run ESLint validation
npm run lint
```

---

## 🔒 Competition Constraints Compliance
- **Scope:** Static frontend prototype and documentation only.
- **Boundary:** Zero backend, database, external API integration, authentication, or AI/ML runtime code has been introduced during Phase 01.
- All telemetry data is sourced from clearly labeled, typed mock repositories (`src/lib/mock-data.ts`).
