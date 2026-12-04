export interface NavItem {
  id: string;
  label: string;
  href: string;
  iconName: 
    | "LayoutDashboard" 
    | "Database" 
    | "GitFork" 
    | "AlertTriangle" 
    | "Disc" 
    | "Search" 
    | "CheckCircle2";
  badge?: string;
  badgeType?: "critical" | "warning" | "info" | "success";
  description: string;
}

export const MAIN_NAV_ITEMS: NavItem[] = [
  {
    id: "command-center",
    label: "Overview",
    href: "/command-center",
    iconName: "LayoutDashboard",
    description: "Live supervisory overview, key metrics & plant health",
  },
  {
    id: "data-studio",
    label: "Data studio",
    href: "/data-studio",
    iconName: "Database",
    description: "Raw sensor telemetry, lab QA/QC logs & parameter trends",
  },
  {
    id: "process-map",
    label: "Process map",
    href: "/process-map",
    iconName: "GitFork",
    badge: "Train A/B",
    badgeType: "info",
    description: "Multi-stage effluent treatment flow diagrams & tank telemetry",
  },
  {
    id: "incidents",
    label: "Incidents",
    href: "/incidents",
    iconName: "AlertTriangle",
    badge: "2 Active",
    badgeType: "critical",
    description: "Alarm triage, threshold breaches & containment protocol",
  },
  {
    id: "flight-recorder",
    label: "Historical explorer",
    href: "/flight-recorder",
    iconName: "Disc",
    badge: "Live Log",
    badgeType: "info",
    description: "High-frequency blackbox telemetry capture & historic playback",
  },
  {
    id: "investigation",
    label: "Workbench",
    href: "/investigation",
    iconName: "Search",
    description: "Hypothesis tree, causal timeline & multi-parameter correlation",
  },
  {
    id: "resolution",
    label: "Actions & retests",
    href: "/resolution",
    iconName: "CheckCircle2",
    badge: "1 Signoff",
    badgeType: "warning",
    description: "CAPA execution tracker & Bangladesh DoE compliance sign-offs",
  },
];
