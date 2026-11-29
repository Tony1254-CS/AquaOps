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

// Module 06: Counter-Evidence Investigation types
export type InvestigationFamily =
  | "Organic Treatment Response"
  | "Solids Separation & Clarification"
  | "Resource-Intensity & Hydraulic Deviations"
  | "TDS Persistence Screening";

export type InvestigationState =
  | "POTENTIALLY_SUPPORTED"
  | "INSUFFICIENT_EVIDENCE"
  | "NEEDS_VERIFICATION"
  | "CONTRADICTED_BY_PROCESS_DATA";

export type EvidenceProvenance =
  | "REAL DATA"
  | "ILLUSTRATIVE DATA"
  | "SYNTHETIC EVENT DATA"
  | "SIMULATED EXTRACTION"
  | "UNVERIFIED"
  | "INCOMPLETE EVIDENCE"
  | "VERIFIED_BENCH"
  | "TELEMETRY_LOG"
  | "PLC_REGISTER"
  | "FIELD_INSPECTION"
  | "SOP_STANDARD"
  | "UNVERIFIED_LOGBOOK";

export interface EvidenceItem {
  id: string;
  sourceType: "telemetry" | "lab_log" | "sop" | "inspection" | "plc";
  title: string;
  source: string;
  parameter?: string;
  value?: string | number;
  unit?: string;
  timestamp: string;
  samplingPoint?: string;
  sourceRef?: string;
  provenanceStatus: EvidenceProvenance;
  confidence: "High" | "Medium" | "Low";
  recordUrl?: string;
  type?: "telemetry" | "lab_log" | "sop" | "photo"; // legacy compatibility
}

export interface MissingEvidenceItem {
  id: string;
  parameter: string;
  requiredRecord: string;
  targetSamplingPoint: string;
  diagnosticPurpose: string;
  suggestedAction: string;
  dispatchableWorkOrder?: boolean;
  assignedWorkOrderId?: string;
}

export interface DiagnosticRecommendation {
  id: string;
  recommendationText: string;
  distinguishesHypotheses: string[];
  diagnosticUtility: string;
  missingInfoAddressed: string;
  targetSourceRecord: string;
  urgency: "Immediate" | "Next Sampling Shift" | "Scheduled Retest";
}

export interface Hypothesis {
  id: string;
  incidentId: string;
  title: string;
  family: InvestigationFamily;
  state: InvestigationState;
  primaryEvidence: string;
  supportingData?: string;
  assignedInvestigator: string;
  supportingEvidence: EvidenceItem[];
  contradictingEvidence: EvidenceItem[];
  missingEvidence: MissingEvidenceItem[];
  nextRecommendation?: DiagnosticRecommendation;
  auditHistory?: { timestamp: string; action: string; actor: string }[];
  domain?: "Mechanical Failure" | "Chemical Shock Load" | "Biological Inactivation" | "Operator Error" | string; // legacy compatibility
  likelihood?: number; // legacy compatibility
  status?: "verified" | "investigating" | "disproven"; // legacy compatibility
}

// Module 07: Resolution & CAPA types
export type ScientificResolutionState =
  | "VERIFIED_IMPROVEMENT"
  | "UNRESOLVED_DEVIATION"
  | "NO_MATERIAL_CHANGE"
  | "INCONCLUSIVE"
  | "RETEST_REQUIRED";

export interface ComparabilityCheckResult {
  passed: boolean;
  parameterValid: boolean;
  unitCompatible: boolean;
  samplingPointMatched: boolean;
  reportingWindowValid: boolean;
  methodCompatible: boolean;
  sampleTypeMatched: boolean;
  metadataComplete: boolean;
  provenanceTraceable: boolean;
  limitApplicable: boolean;
  reasons: string[];
  checkedAt: string;
}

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
  resolutionState?: ScientificResolutionState;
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
    samplingPoint?: string;
    method?: string;
    sampleType?: string;
    provenance?: EvidenceProvenance;
  };
  comparabilityCheck?: ComparabilityCheckResult;
  investigationId?: string;
  hypothesisId?: string;
  missingEvidenceRef?: string;
  doeVerified: boolean;
  closedAt?: string;
  blockedReason?: string;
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

// 48-Month Historical Explorer & Resource Analytics (Prompt 03 & Phase 02)
export type PlantKey = "Biological" | "CAS" | "MBR-RO";

export interface PlantMetadata {
  id: PlantKey;
  name: string;
  shortName: string;
  technology: string;
  location: string;
  designCapacityM3Day: number;
  reportingPeriod: string;
  totalRecords: number;
  provenance: EvidenceProvenance;
  description: string;
  effluentComplianceRate: number;
  meanSpecificEnergy: number;
}

export interface VerifiedCandidateFinding {
  id: string;
  findingCode: string;
  title: string;
  plantId: PlantKey;
  period: string;
  observedValues: string;
  formula: string;
  sampleCount: number;
  sourceReference: string;
  limitations: string;
  investigationQuestion: string;
  targetMetric: string;
  badge: string;
  correlationStatistic?: string;
  significanceP?: string;
}

export interface HistoricalClosureMarker {
  type: "EID_UL_FITR" | "EID_UL_ADHA" | "SCHEDULED_MAINTENANCE";
  label: string;
  shutdownDays: number;
  dates: string;
  provenance: "ILLUSTRATIVE CLOSURE RECORD" | "VERIFIED PLANT LOG";
  note: string;
}

export interface HistoricalMonthRecord {
  month: string; // "2022-01"
  monthLabel: string; // "Jan 2022"
  year: number;
  monthIndex: number;
  plantId?: PlantKey;
  cod: number | null;
  bod5: number | null;
  tds: number | null;
  tss: number | null;
  do: number | null;
  svi: number | null;
  mlss: number | null;
  influentFlow: number | null; // m3/day avg
  treatedVolumeM3Month: number | null; // m3/month
  electricityKwhMonth: number | null; // kWh/month
  specificEnergyKwhM3: number | null;
  dataCompletenessScore: number; // 0-100%
  isMissing: boolean;
  missingReason?: string;
  closureMarker?: HistoricalClosureMarker;
  provenance: EvidenceProvenance;
  influentCod?: number | null;
  influentBod?: number | null;
  influentTds?: number | null;
  influentPh?: number | null;
  basinPh?: number | null;
  mltC?: number | null;
  effluentColour?: number | null;
}

export interface SpecificEnergyCalculation {
  electricityKwh: number;
  treatedVolumeM3: number;
  specificEnergyKwhM3: number | null;
  periodLabel: string;
  sourceRecords: string[];
  isComputable: boolean;
  reason?: string;
}

export interface StageRemovalEfficiency {
  parameter: string;
  influentValue: number;
  effluentValue: number;
  unit: string;
  stageFrom: string;
  stageTo: string;
  removalEfficiencyPercent: number | null;
  canCompare: boolean;
  statusLabel: "COMPARABLE" | "Cannot Compare Yet";
  failureReason?: string;
}

export interface DataCompletenessIndex {
  requiredFields: string[];
  availableFields: string[];
  missingFields: string[];
  completenessPercent: number;
  reportingPeriod: string;
  explanation: string;
}

export interface PollutantLoadSummary {
  parameter: string;
  monthlyMeanMgL: number;
  dailyFlowM3Day: number;
  loadKgDay: number | null;
  periodLabel: string;
  provenance: EvidenceProvenance;
  isComputable: boolean;
  reason?: string;
}

export interface GizEvidencePack {
  facilityName: string;
  facilityUnit: string;
  doeStationId: string;
  reportingPeriod: string;
  generatedAt: string;
  provenance: EvidenceProvenance;
  parameters: {
    parameter: string;
    doeStandard: string;
    monthlyMean: number | null;
    stdDev: number | null;
    sampleCount: number;
    unit: string;
    samplingLocation: string;
    analyticalMethod: string;
    complianceStatus: "COMPLIANT" | "EXCEEDANCE" | "DATA_GAP";
    pollutantLoadKgDay: number | null;
  }[];
  energyBalance: {
    totalElectricityKwh: number;
    totalTreatedM3: number;
    specificEnergyKwhM3: number | null;
  };
  completeness: DataCompletenessIndex;
  openGapsCount: number;
  correctiveActionsCount: number;
  retestsCount: number;
  doeSignoffStatus: "SIGNED_OFF" | "PENDING_VERIFICATION" | "BLOCKED";
}

export interface CopilotKnowledgeItem {
  id: string;
  source: string;
  clause: string;
  title: string;
  content: string;
  tags: string[];
}

