# Graph Report - aquaops  (2026-11-30)

## Corpus Check
- Corpus is ~39,653 words - fits in a single context window. You may not need a graph.

## Summary
- 288 nodes · 836 edges · 14 communities (9 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Package Dependencies & ESLint
- App Pages & Workflows
- Command Center Dashboard
- Mock Data & App Store
- App Shell & Navigation
- Documentation & Compliance Spec
- Shared UI Primitives
- TypeScript Compiler Config
- Command Center Screenshot
- Next.js Brand SVG
- File Icon Asset
- Globe Icon Asset
- Vercel Brand SVG
- Window Icon Asset

## God Nodes (most connected - your core abstractions)
1. `cn()` - 70 edges
2. `react` - 36 edges
3. `useAppStore()` - 31 edges
4. `lucide-react` - 29 edges
5. `Button` - 25 edges
6. `IncidentCenterPage()` - 18 edges
7. `DataStudioPage()` - 16 edges
8. `AppContextType` - 16 edges
9. `compilerOptions` - 16 edges
10. `Modal()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `CommandCenterPage()` --calls--> `CommandCenterView()`  [EXTRACTED]
  src/app/command-center/page.tsx → src/components/dashboard/command-center-view.tsx
- `DataStudioPage()` --calls--> `useAppStore()`  [EXTRACTED]
  src/app/data-studio/page.tsx → src/lib/store/app-store.tsx
- `FlightRecorderPage()` --calls--> `TelemetryTrendChart()`  [EXTRACTED]
  src/app/flight-recorder/page.tsx → src/components/dashboard/telemetry-trend-chart.tsx
- `FlightRecorderPage()` --calls--> `useAppStore()`  [EXTRACTED]
  src/app/flight-recorder/page.tsx → src/lib/store/app-store.tsx
- `IncidentCenterPage()` --calls--> `useAppStore()`  [EXTRACTED]
  src/app/incidents/page.tsx → src/lib/store/app-store.tsx

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Seven Connected PureFlow Operational Modules** — readme_command_center, readme_data_studio, readme_process_map, readme_incident_center, readme_flight_recorder, readme_investigation_studio, readme_resolution_center [EXTRACTED 1.00]
- **Round 1 Verifiable Compliance Pipeline** — roadmap_evidence_gate, roadmap_counter_evidence_matrix, roadmap_closed_loop_retest_ledger, roadmap_evidence_pack [EXTRACTED 1.00]
- **Real-Time ETP Telemetry & Compliance Monitoring Loop** — public_screenshots_command_center_scada_telemetry_hub, public_screenshots_command_center_critical_telemetry_banner, public_screenshots_command_center_kpi_grid, public_screenshots_command_center_doe_compliance_monitoring [INFERRED 0.85]

## Communities (14 total, 5 thin omitted)

### Community 0 - "Package Dependencies & ESLint"
Cohesion: 0.05
Nodes (40): eslintConfig, dependencies, class-variance-authority, clsx, lucide-react, next, react, react-dom (+32 more)

### Community 1 - "App Pages & Workflows"
Cohesion: 0.20
Nodes (35): DataStudioPage(), FlightRecorderPage(), IncidentCenterPage(), InvestigationPage(), ProcessMapPage(), ResolutionPage(), RecentIncidentsTable(), SeverityBadge() (+27 more)

### Community 2 - "Command Center Dashboard"
Cohesion: 0.09
Nodes (30): class-variance-authority, recharts, CommandCenterPage(), HomePage(), CommandCenterView(), DataFreshnessBar(), PlantOverview(), ChartTooltip() (+22 more)

### Community 3 - "Mock Data & App Store"
Cohesion: 0.12
Nodes (35): RecentIncidentsTableProps, MetricCardProps, PARAMETER_NAMES, MOCK_BENCH_LOGS, MOCK_BLACKBOX_EVENTS, MOCK_CAPA_ACTIONS, MOCK_DATASETS, MOCK_HYPOTHESES (+27 more)

### Community 4 - "App Shell & Navigation"
Cohesion: 0.11
Nodes (24): nextConfig, next, geistMono, geistSans, metadata, RootLayout(), Breadcrumbs(), GlobalSearchModal() (+16 more)

### Community 5 - "Documentation & Compliance Spec"
Cohesion: 0.09
Nodes (18): Next.js Breaking-Change Agent Rules, Unified localStorage App Store, AquaOps Environmental Intelligence & Compliance OS, Command Center Module, Data Studio Module, Bangladesh DoE ECR 2023 Schedule 12, Bangladesh DoE Form 12 Statutory Seal, Flight Recorder Module (+10 more)

### Community 6 - "Shared UI Primitives"
Cohesion: 0.19
Nodes (13): lucide-react, react, ButtonProps, buttonVariants, DrawerProps, EmptyStateProps, ErrorStateProps, InputProps (+5 more)

### Community 7 - "TypeScript Compiler Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 8 - "Command Center Screenshot"
Cohesion: 0.50
Nodes (8): Critical Telemetry Breach Alert Banner (DO 1.55 mg/L), DoE Regulatory Compliance Monitoring (GAZ-ETP-002), Apex Textile Mills Ltd Central Biological ETP Unit #02 Overview, Four-Column ETP Operational KPI Grid, SCADA Telemetry Hub Status Strip, AquaOps Command Center UI Screenshot, Operations Sidebar Navigation & Telemetry Gateway Footer, Global Context & Search Header

## Knowledge Gaps
- **20 isolated node(s):** `@xyflow/react`, `react-dom`, `@tailwindcss/turbopack`, `@types/node`, `@types/react` (+15 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 99 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Shared UI Primitives` to `Package Dependencies & ESLint`, `App Pages & Workflows`, `Command Center Dashboard`, `Mock Data & App Store`, `App Shell & Navigation`?**
  _High betweenness centrality (0.133) - this node is a cross-community bridge._
- **What connects `@xyflow/react`, `react-dom`, `@tailwindcss/turbopack` to the rest of the system?**
  _20 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Package Dependencies & ESLint` be split into smaller, more focused modules?**
  _Cohesion score 0.04878048780487805 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `App Pages & Workflows` to `Command Center Dashboard`, `Mock Data & App Store`, `App Shell & Navigation`, `Shared UI Primitives`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **Should `Command Center Dashboard` be split into smaller, more focused modules?**
  _Cohesion score 0.09041835357624832 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `Shared UI Primitives` to `Package Dependencies & ESLint`, `App Pages & Workflows`, `Command Center Dashboard`, `Mock Data & App Store`, `App Shell & Navigation`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `Mock Data & App Store` be split into smaller, more focused modules?**
  _Cohesion score 0.12280701754385964 - nodes in this community are weakly interconnected._