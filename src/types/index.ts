export type StatusLevel = "normal" | "warning" | "critical" | "unknown";

export type IncidentSeverity = "critical" | "warning" | "info" | "resolved";

export type IncidentStatus = 
  | "detected" 
  | "investigating" 
  | "containment" 
  | "corrective_action" 
  | "resolved" 
  | "verified";

export interface PlantSummary {
  id: string;
  name: string;
  unit: string;
  location: string;
  district: string;
  division: string;
  operationalMode: string;
  status: "Normal Operations" | "Elevated Risk" | "Critical Exceedance" | "Maintenance";
  statusLevel: StatusLevel;
  designCapacityM3Day: number;
  currentFlowRateM3Hr: number;
  treatedTodayM3: number;
  dischargeComplianceRate: number; // percentage e.g. 96.4%
  activeIncidentsCount: number;
  lastTelemetrySync: string; // ISO
  complianceStandard: "Department of Environment (DoE) Bangladesh - ECR 2023";
}

export interface MetricData {
  id: string;
  label: string;
  code: string;
  stage: string;
  value: number;
  unit: string;
  target?: number;
  minThreshold?: number;
  maxThreshold?: number;
  doeStandardLimit?: string;
  status: StatusLevel;
  trend: "up" | "down" | "stable";
  change24h: number; // percentage or delta
  sparkline: number[];
  lastUpdated: string;
}

export interface TreatmentStage {
  id: string;
  stepNumber: number;
  name: string;
  category: "pre_treatment" | "primary" | "biological" | "secondary" | "tertiary" | "discharge";
  status: StatusLevel;
  train: "Train A" | "Train B" | "Both";
  retentionTimeHours: number;
  activeSensors: number;
  totalSensors: number;
  keyMetricLabel: string;
  keyMetricValue: string;
  statusMessage: string;
  pumps?: { tag: string; state: "RUNNING" | "STANDBY" | "TRIP"; powerKw?: number }[];
  inflowRateM3Hr?: number;
  outflowRateM3Hr?: number;
  basinLevelPercent?: number;
}

export interface IncidentRecord {
  id: string;
  incidentCode: string;
  title: string;
  stageName: string;
  train: "Train A" | "Train B";
  severity: IncidentSeverity;
  status: IncidentStatus;
  detectedAt: string;
  durationMinutes: number;
  parameterBreached: string;
  recordedValue: string;
  thresholdLimit: string;
  assignedEngineer: string;
  containmentAction: string;
  rootCauseHypothesis?: string;
  evidenceItemsCount: number;
  workOrderId?: string;
  retestStatus?: "not_required" | "pending" | "passed" | "failed";
  retestValue?: string;
  doeAttestationSigned?: boolean;
  history?: { timestamp: string; action: string; actor: string }[];
}

export interface TelemetryPoint {
  time: string;
  cod: number;
  codLimit: number;
  tss: number;
  tssLimit: number;
  ph: number;
  phMinLimit: number;
  phMaxLimit: number;
  flowRate: number;
  do: number;
}

export interface SystemNotification {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  severity: IncidentSeverity;
  read: boolean;
  sourceModule: string;
  actionUrl?: string;
}

export interface NavItemConfig {
  title: string;
  href: string;
  iconName: string;
  badge?: string;
  badgeVariant?: "default" | "critical" | "warning" | "success";
  description: string;
}

// Module 02: Data Studio types
export interface SensorRow {
  tag: string;
  parameter: string;
  location: string;
  stageId: string;
  currentValue: string;
  targetStandard: string;
  driftStatus: "calibrated" | "minor_drift" | "recalibration_due";
  lastCalibration: string;
  signalType: string;
}

export interface BenchLog {
  id: string;
  testDate: string;
  sensorTag: string;
  parameter: string;
  onlineValue: number;
  labValue: number;
  unit: string;
  driftDelta: number;
  method: string;
  chemist: string;
  status: "verified" | "drift_alert" | "recalibration_needed";
}

export interface UploadedDataset {
  id: string;
  filename: string;
  uploadedAt: string;
  rowCount: number;
  status: "compliant" | "breach_detected" | "processing";
  parametersDetected: string[];
  breachSummary?: string;
  records: Array<{
    timestamp: string;
    cod: number;
    tss: number;
    ph: number;
    do?: number;
    bod?: number;
    flowRate: number;
    breachFlag?: boolean;
  }>;
}

// Module 05: Flight Recorder types
export interface BlackboxEvent {
  id: string;
  timestamp: string;
  time: string;
  equipmentTag: string;
  stageName: string;
  eventType: "ALARM" | "TRIP" | "WARNING" | "OPERATOR_ACTION" | "FLOW_SURGE" | "CALIBRATION";
  description: string;
  severity: IncidentSeverity;
  relatedIncidentId?: string;
}

// Module 06: Investigation types
export interface EvidenceItem {
  id: string;
  type: "telemetry" | "lab_log" | "sop" | "photo";
  title: string;
  source: string;
  timestamp: string;
  confidence: "High" | "Medium" | "Low";
}

export interface Hypothesis {
  id: string;
  incidentId: string;
  title: string;
  domain: "Mechanical Failure" | "Chemical Shock Load" | "Biological Inactivation" | "Operator Error";
  likelihood: number; // percentage
  status: "verified" | "investigating" | "disproven";
  primaryEvidence: string;
  supportingData: string;
  assignedInvestigator: string;
  supportingEvidence: EvidenceItem[];
  contradictingEvidence: EvidenceItem[];
}

// Module 07: Resolution & CAPA types
export interface CapaAction {
  id: string;
  code: string;
  title: string;
  incidentRef: string;
  incidentId: string;
  stage: string;
  type: "Corrective" | "Preventive";
  priority: "P1 - Critical" | "P2 - High" | "P3 - Normal";
  status: "Assigned" | "In_Progress" | "Pending_Signoff" | "Completed";
  owner: string;
  deadline: string;
  notes?: string;
  retestRequired: boolean;
  retestResult?: {
    testedAt: string;
    parameter: string;
    value: number;
    unit: string;
    thresholdLimit: number;
    compliant: boolean;
    testedBy: string;
  };
  doeVerified: boolean;
  closedAt?: string;
}

// Global Search
export interface GlobalSearchResult {
  id: string;
  category: "incident" | "sensor" | "equipment" | "work_order" | "hypothesis" | "dataset";
  title: string;
  subtitle: string;
  badge?: string;
  badgeColor?: string;
  url: string;
}

// Toast Feedback System
export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: "success" | "warning" | "error" | "info";
  timestamp?: number;
}
