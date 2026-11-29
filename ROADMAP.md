# AquaOps — Technical Gap Analysis & Round 1 Implementation Roadmap
**Document Version:** 1.0.0 • **Target Milestone:** Round 1 Competition Submission • **Scope:** Remaining Core & Supporting Capabilities

---

## Executive Summary & Strategic Pivot

### 1.1 The Domain Pivot
Traditional pitches relying on *"low instrumentation"* or *"AI will automatically dose chemicals"* are scientifically fragile and commercially weak. Recent research and regulatory developments confirm:
- **Government Online Monitoring Drive:** The Bangladesh Department of Environment (DoE) and international partners (GIZ/DWASA) are actively driving online ETP monitoring. Local vendors already sell remote telemetry RTUs connecting to government servers.
- **The True Operational Gap:** Sensors tell a factory when a threshold is breached. **They do not tell the factory what to inspect, who owns the remediation, or what proves the fix worked.**
- **The Core Value Proposition:**
  > *"AquaOps is the corrective-action, counter-evidence, and verifiable compliance layer for the day an industrial ETP goes online. It makes honest operational records scientifically provable."*
- **Competition Weighting (Round 1):** The evaluation rubric allocates approximately **75% to the pitch deck, market validation, alternatives analysis, and business model**, and **15% to the interactive frontend**.

---

## Complete Gap Analysis: Remaining Capabilities

```mermaid
flowchart TD
    subgraph P0_CORE ["Core Capabilities (P0)"]
        C1["CORE 01: Evidence Gate & Comparability Engine\n(8-Point Rule Engine & 'Cannot Compare Yet' Gate)"]
        C2["CORE 02: Counter-Evidence Investigation Matrix\n(Supporting vs Contradictory vs Missing Evidence)"]
        C3["CORE 03: Closed-Loop Retest Ledger\n(5-State Scientific Resolution Gatekeeper)"]
    end

    subgraph P1_SUPPORT ["Supporting Capabilities (P1)"]
        S1["SUPPORT 01: 48-Month Historical Explorer\n(Jan 2022–Dec 2025 with Eid-Closure Markers)"]
        S2["SUPPORT 02: Plant Overview & Resource Intelligence\n(kWh/m³, Removal %, Data Completeness)"]
        S3["SUPPORT 03: Evidence Pack & Grounded Copilot\n(GIZ Self-Monitoring Format & ECR Schedule 12 Quotes)"]
    end

    C1 --> C2
    C2 --> C3
    S1 -.-> C2
    C3 --> S3
```

---

## CORE 01 — Evidence Gate & Sample Comparability Engine
**Priority:** Highest (P0) • **Status in Codebase:** Partially Implemented (~60%)

### What Is Currently Built:
- Tabular views for Online Sensor Matrix and Wet-Chemistry Bench Logs in `/data-studio`.
- Numeric drift calculation (`driftDelta = |onlineValue - labValue|`).
- CSV batch upload with row parsing.

### What Is Missing & Needs Implementation:
1. **The 8-Point Scientific Comparability Engine:**
   Measurements cannot be compared merely because both have the same unit (e.g., $mg/L$). The system must execute eight deterministic checks before permitting any comparative calculation:
   - **Parameter:** Are both records measuring the identical chemical entity?
   - **Unit:** Are measurement units mathematically compatible?
   - **Sampling Point (Stream Alignment):** Is an influent observation being correctly paired with an effluent observation, or are two conflicting outfall streams being conflated?
   - **Timestamp / Reporting Window:** Are observations collected within a valid, scientifically defensible hydraulic retention window?
   - **Measurement Method:** Is an online optical/photometric sensor being paired with an approved standard method (e.g., Closed Reflux Titrimetric vs Photometric)?
   - **Sample Type:** Are 24-hour composite flow-weighted averages being mistakenly compared against single grab samples?
   - **Completeness:** Are mandatory provenance metadata fields present (analyst ID, laboratory accreditation, calibration certificate)?
   - **Provenance:** Can the data point be traced directly to an accredited bench log or tamper-evident Modbus register?

2. **The "Cannot Compare Yet" Deterministic Blocking Gate:**
   - When a comparability check fails (e.g., sample period mismatch between influent and effluent COD), the UI must explicitly **refuse** to calculate removal efficiency.
   - Display a prominent banner: **`[Cannot Compare Yet: Reporting Period Mismatch]`**, explaining exactly what metadata is missing rather than rendering a misleading percentage.

3. **Laboratory PDF Intake Interface (AI OCR Mocked):**
   - An interactive modal simulating document extraction from scanned wet-lab certificates.
   - Display bounding box page/region coordinates (e.g., `Page 1, Region B: COD = 184 mg/L`).
   - Flag low-confidence fields with a mandatory human confirmation prompt (`Request Analyst Confirmation`).

4. **Plausibility Anomaly Flags (Strictly Labeled "Verify", Never "Fraud"):**
   - **Repeated Identical Values Flag:** Detect identical decimal readouts across multiple shifts (indicating copy-pasted logbooks without actual sampling).
   - **Flow Above Design Capacity Flag:** Flag hydraulic inflows exceeding the clarifier/aeration basin design bounds (e.g., $> 200\text{ m}^3/\text{h}$).
   - **Energy vs Flow Disconnect Flag:** Detect periods where flow is recorded but specific energy consumption ($\text{kWh/m}^3$) is near zero (indicating pumps were shut down and untreated wastewater was bypassed).
   - **"Cannot Assess" State:** Triggered when critical operational context is absent.

---

## CORE 02 — Counter-Evidence Investigation Engine
**Priority:** Flagship Feature (P0) • **Status in Codebase:** Partially Implemented (~45%)

### What Is Currently Built:
- Hypothesis cards in `/investigation` under mechanical, chemical, and biological domains.
- Data structures in `src/types/index.ts` for supporting and contradicting evidence.

### What Is Missing & Needs Implementation:
1. **Elimination of Artificial "AI Certainty" Scores:**
   - Remove all arbitrary percentage scores (e.g., `85% Root Cause Certainty`). Unvalidated probabilistic claims alienate experienced industrial engineers and technical judges.
   - Replace with rule-defined qualitative confidence levels:
     - `Potentially Supported`
     - `Insufficient Evidence`
     - `Needs Verification`
     - `Contradicted by Process Data`

2. **The 3 Canonical Investigation Families:**
   Group all deviation analyses strictly into the three industrial failure modes:
   - **Family 01 — Organic Treatment Response:** Deviation in COD, $\text{BOD}_5$, Dissolved Oxygen (DO), or Food-to-Microorganism ($F/M$) ratio.
   - **Family 02 — Solids Separation & Clarification:** Deviation in TSS, Sludge Volume Index (SVI), Mixed Liquor Suspended Solids (MLSS), or sludge blanket height.
   - **Family 03 — Resource-Intensity & Hydraulic Deviations:** Disconnects between electrical consumption ($\text{kWh}$), influent flow rate ($\text{m}^3/\text{h}$), and blowers/pumps online.
   - *(Note: TDS persistence remains a secondary rule-based screening indicator).*

3. **The Counter-Evidence Matrix UI Layout:**
   For any detected process deviation (e.g., *Effluent COD Surge $> 200\text{ mg/L}$*), display competing hypotheses side-by-side with three distinct evidence columns:
   - **Supporting Evidence:** What available records point toward this explanation?
   - **Contradictory Evidence:** What sensor or lab data directly rules this out?
   - **Missing Evidence:** What unrecorded parameter leaves this hypothesis unproven?

4. **"Next Useful Evidence Recommended" Panel:**
   - Below the matrix, the system prescribes the single most diagnostic test to distinguish between competing hypotheses (e.g., *"Perform Microscopic Sludge Exam for Filamentous Bulking and retrieve Blower #03 maintenance logs before concluding DO starvation"*).

---

## CORE 03 — Closed-Loop Investigation & Retest Ledger
**Priority:** Highest Practical Value (P0) • **Status in Codebase:** Substantially Implemented (~90%)

### What Is Currently Built:
- Corrective and Preventive Action (CAPA) work order workflow in `/resolution`.
- Assignment of accountable engineer and statutory remediation deadline.
- **Retest Gatekeeper:** The system actively refuses sign-off if the retest value exceeds Bangladesh ECR 2023 limits.

### What Is Missing & Needs Implementation:
1. **5-State Scientific Resolution Taxonomy:**
   Expand the current binary (Pass/Fail) resolution status to the five standard industrial investigation outcomes:
   - `Verified Improvement`: Retest confirmed compliant against valid baseline.
   - `Unresolved Deviation`: Remediated action completed, but effluent still breaches standard.
   - `No Material Change`: Operational changes yielded no statistically detectable shift.
   - `Inconclusive`: Next measurement was taken under incomparable sampling conditions.
   - `Retest Required`: Action marked physically complete; awaiting laboratory verification.

2. **Direct Linkage from Matrix to Ledger:**
   - A one-click action from the Counter-Evidence Matrix directly spawning an assigned investigation work order pre-populated with the missing evidence requirements.

---

## Supporting Capabilities

### SUPPORT 01 — 48-Month Historical Explorer
**Priority:** P0 Demonstration • **Status in Codebase:** Incomplete (~35%)
- **What Exists:** A 24-hour high-frequency blackbox event scrubber in `/flight-recorder`.
- **What Is Missing:**
  - Macro timeline spanning **48 calendar months (January 2022 – December 2025)** based on real textile wastewater datasets.
  - Multi-parameter monthly trends: COD, $\text{BOD}_5$, TDS, TSS, DO, SVI, MLSS, Inflow, and Electricity consumption.
  - **Eid-Closure Annotation Markers:** Clear timeline callouts indicating annual festival plant shutdowns (Eid-ul-Fitr / Eid-ul-Adha) where microbial biomass suffers starvation due to dyehouse zero-discharge windows.

### SUPPORT 02 — Plant Overview & Resource Intelligence
**Priority:** P1 Supporting • **Status in Codebase:** Largely Complete (~85%)
- **What Exists:** Interactive plant header, DoE compliance rate, flow rate, cumulative volume, active incidents count, and multi-stage treatment flow in `/command-center` and `/process-map`.
- **What Is Missing:**
  - Specific Resource Intensity KPI: **$\text{kWh/m}^3$ treated**.
  - Stage-wise **Removal Efficiency (%)** metrics (e.g., Primary Lamella Clarifier COD Removal: $42\%$, Biological Aeration Basin COD Removal: $88\%$).
  - **Data Completeness Index (%)**: Explicit indicator showing the percentage of required sensor and lab metadata points populated.

### SUPPORT 03 — Evidence Pack & Grounded Copilot
**Priority:** P1 Supporting • **Status in Codebase:** Incomplete (~40%)
- **What Exists:** DoE Form 12 modal and CSV export.
- **What Is Missing:**
  - **GIZ Self-Monitoring Evidence Pack:** An exportable, audit-ready summary containing:
    - Monthly parameter averages and standard deviations.
    - Verified sampling locations and accredited testing methods.
    - **Total Pollutant Load in kg/day:**
      $$\text{Pollutant Load (kg/day)} = \frac{\text{Monthly Mean Concentration (mg/L)} \times \text{Daily Flow Rate (m}^3\text{/day)}}{1000}$$
    - Energy balance and open investigation gaps.
  - **Grounded Copilot Drawer:**
    - A focused technical assistant that provides verbatim regulatory citations from **Bangladesh ECR 2023 Schedule 12** and approved ETP Standard Operating Procedures (SOPs).
    - **Strict Guardrail:** Zero autonomous dosing advice; zero generative hallucinations. Strictly explains established findings with source-linked legal text.

---

## Round 1 Submission Deliverables Checklist

### 1. Pitch Deck Structure (7 Slides)
The competition evaluation allocates ~75% to this deck:

| Slide # | Title | Critical Content & Evidence |
| :--- | :--- | :--- |
| **01** | **The Real Problem** | The hidden failure modes of industrial ETPs: unrecorded shock loads, delayed lab turnaround, and unprovable logbooks. One permissioned factory quote. |
| **02** | **Today vs. Alternatives** | Comparison matrix: Manual logbooks vs. TPRO government portal vs. Local IoT vendors vs. Multi-million dollar Veolia digital twins. |
| **03** | **Product & Buyer** | One-sentence pitch: *"AquaOps is the corrective-action and evidence layer for industrial ETPs."* User: ETP Plant Chemist / Operator. Payer: Factory Managing Director / Group Compliance Head. |
| **04** | **Core Operational Flow** | 4-step click path with static prototype screenshots: Evidence Gate $\rightarrow$ Counter-Evidence Matrix $\rightarrow$ Retest Ledger $\rightarrow$ Evidence Pack. |
| **05** | **Technology Architecture** | Explicitly bifurcated: AI OCR & document extraction vs. 100% deterministic rule engines. All data explicitly labeled as *Real* or *Illustrative*. |
| **06** | **Market Sizing & Unit Economics** | Sourced market range: 556 plants (Eco-Business) to 2,312 installed ETPs (TBS News); beachhead: 416 textile wet units in the Meghna River Corridor. Initial SaaS pricing hypothesis ($150–$350/mo/plant). |
| **07** | **SDG 6.3 & Roadmap** | Process impact indicators: Mean Time to Remediation (MTTR), % Incidents Closed with Valid Retest, % Records with Full Provenance. 10-day sprint milestones. |

---

### 2. Video Pitch Script (3 Minutes Exact)

```
00:00 - 00:30  [Problem]: Why sensor alerts alone fail without actionable investigation and verifiable proof.
00:30 - 01:10  [Evidence Gate]: Attempting an invalid COD comparison -> "Cannot Compare Yet" blocking gate.
01:10 - 01:50  [Counter-Evidence Matrix]: Competing hypotheses with Supporting, Contradictory, and Missing Evidence.
01:50 - 02:25  [Retest Gatekeeper]: Submitting an invalid retest -> Closure blocked; passing retest -> Case sealed.
02:25 - 02:45  [SDG 6.3 & Environmental Impact]: Clean water compliance metrics and river basin conservation.
02:45 - 03:00  [Pilot Plan & Close]: Target beachhead across 416 Meghna river factories.
```

---

### 3. Five-Screen Interactive Prototype Walkthrough
Every screen in the prototype must be explicitly marked with provenance tags:

1. **Screen 01 — Overview & Resource Intelligence** (`/command-center`): Treatment train status, $\text{kWh/m}^3$, DoE compliance index. *(Tag: REAL SCADA TELEMETRY)*
2. **Screen 02 — Evidence Gate & Plausibility Failure** (`/data-studio`): Reporting period mismatch triggers *"Cannot Compare Yet"*; repeated values flagged for verification. *(Tag: REAL LAB INTAKE / ILLUSTRATIVE ERROR)*
3. **Screen 03 — Incident Dossier** (`/incidents`): Active DO collapse and surfactant foam event with stage timeline. *(Tag: REAL HISTORICAL BREACH)*
4. **Screen 04 — Counter-Evidence Matrix & Blocked Closure** (`/investigation` & `/resolution`): Competing hypotheses side-by-side; closure blocked without compliant retest. *(Tag: EXPLAINABLE RULE ENGINE)*
5. **Screen 05 — Inspection-Ready Evidence Pack** (`/resolution`): Comprehensive GIZ-format audit report with $\text{kg/day}$ load and statutory sign-off ledger. *(Tag: REGULATORY AUDIT PACK)*

---

## 10-Day Implementation Action Plan

```mermaid
gantt
    title AquaOps 10-Day Implementation Sprint
    dateFormat  YYYY-MM-DD
    section Phase 1: Core
    Evidence Gate & Comparability Checks     :active, p1, 2026-11-30, 2d
    Counter-Evidence Matrix & No-Fake-Scores :p2, after p1, 2d
    Closed-Loop Retest Ledger 5-States       :p3, after p2, 1d
    section Phase 2: Support
    48-Month Historical Explorer & Eid Flags :p4, 2026-12-04, 2d
    Evidence Pack & Grounded Copilot         :p5, after p4, 2d
    section Phase 3: Submission
    Final 5-Screen Alignment & Deck Package  :p6, 2026-12-08, 1d
```

| Phase | Target Deliverable | Files to Update |
| :--- | :--- | :--- |
| **Day 1–2** | 8-Point Comparability Engine, "Cannot Compare Yet" UI, and Plausibility Flags | `src/app/data-studio/page.tsx`, `src/types/index.ts` |
| **Day 3–4** | Counter-Evidence Matrix (Organic, Solids, Resource) and Next Evidence Guide | `src/app/investigation/page.tsx`, `src/lib/store/app-store.tsx` |
| **Day 5** | 5-State Scientific Retest Ledger & Closed-Loop Integration | `src/app/resolution/page.tsx` |
| **Day 6–7** | 48-Month Macro Historical Explorer with Eid-Closure markers | `src/app/flight-recorder/page.tsx` |
| **Day 8–9** | GIZ-style Evidence Pack Generator & Grounded ECR Copilot | `src/app/resolution/page.tsx`, new modal component |
| **Day 10** | Provenance tagging (`REAL` vs `ILLUSTRATIVE`) & 7-Slide Deck finalizing | `README.md`, presentation assets |

---
*Report stored in Antigravity Brain Artifacts. Ready for immediate step-by-step execution upon user approval.*
