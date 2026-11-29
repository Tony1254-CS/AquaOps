// ============================================================================
// Core 01 — Evidence Gate engine configuration registries.
//
// EVERY threshold in this file carries a `source` string. Nothing here is a
// universal constant: a plant's design capacity comes from the plant record,
// statutory limits are quoted against Bangladesh ECR 2023 Schedule 12, and
// QA/QC windows are plant-configurable defaults (not physics).
// ============================================================================

import type {
  MeasurementMethodId,
  ParameterCode,
  RecordRole,
  SamplingPointId,
  StreamRole,
  UnitCode,
} from "./types.ts";

export interface LimitSpec {
  kind: "CEILING" | "FLOOR" | "RANGE";
  value?: number; // CEILING / FLOOR
  min?: number; // RANGE
  max?: number; // RANGE
}

export interface ParameterSpec {
  code: ParameterCode;
  label: string;
  canonicalUnit: UnitCode;
  limit: LimitSpec;
  limitSource: string;
  /** Methods approved for this parameter, per role-agnostic compatibility. */
  approvedMethods: MeasurementMethodId[];
  methodSource: string;
}

export const PARAMETER_REGISTRY: Record<ParameterCode, ParameterSpec> = {
  PH: {
    code: "PH",
    label: "pH",
    canonicalUnit: "pH",
    limit: { kind: "RANGE", min: 6.5, max: 8.5 },
    limitSource: "Bangladesh ECR 2023 Schedule 12 — effluent discharge standard",
    approvedMethods: ["ONLINE_GLASS_PH", "LAB_BENCH_METER_PH"],
    methodSource: "Glass-electrode potentiometry (online probe vs two-point buffer bench meter)",
  },
  COD: {
    code: "COD",
    label: "Chemical Oxygen Demand",
    canonicalUnit: "mg/L",
    limit: { kind: "CEILING", value: 200 },
    limitSource: "Bangladesh ECR 2023 Schedule 12 — effluent discharge standard",
    approvedMethods: ["ONLINE_UV_VIS_COD", "LAB_SM5220D_COD"],
    methodSource: "UV-Vis online surrogate vs SM 5220 D closed-reflux titrimetric",
  },
  BOD5: {
    code: "BOD5",
    label: "Biochemical Oxygen Demand (5-day)",
    canonicalUnit: "mg/L",
    limit: { kind: "CEILING", value: 50 },
    limitSource: "Bangladesh ECR 2023 Schedule 12 — effluent discharge standard",
    approvedMethods: ["LAB_SM5210B_BOD"],
    methodSource: "SM 5210 B — 5-day incubation at 20 °C (no online equivalent registered)",
  },
  TSS: {
    code: "TSS",
    label: "Total Suspended Solids",
    canonicalUnit: "mg/L",
    limit: { kind: "CEILING", value: 100 },
    limitSource: "Bangladesh ECR 2023 Schedule 12 — effluent discharge standard",
    approvedMethods: ["ONLINE_IR_TSS", "LAB_SM2540D_TSS"],
    methodSource: "IR/nephelometric online vs gravimetric SM 2540 D",
  },
  DO: {
    code: "DO",
    label: "Dissolved Oxygen",
    canonicalUnit: "mg/L",
    limit: { kind: "FLOOR", value: 2.0 },
    limitSource: "Aeration operating floor per plant process requirement (DoE guidance ≥ 2 mg/L)",
    approvedMethods: ["ONLINE_OPTICAL_DO", "LAB_WINKLER_DO"],
    methodSource: "Luminescent optical online vs Winkler azide modification",
  },
  COLOR: {
    code: "COLOR",
    label: "True Color",
    canonicalUnit: "Pt-Co",
    limit: { kind: "CEILING", value: 150 },
    limitSource: "Bangladesh ECR 2023 Schedule 12 — effluent discharge standard",
    approvedMethods: ["LAB_SPECTROPHOTOMETRIC_COLOR"],
    methodSource: "Spectrophotometric Pt-Co/Hazen (no online equivalent registered)",
  },
  // Secondary screening indicator only — never a primary investigation family.
  TDS: {
    code: "TDS",
    label: "Total Dissolved Solids",
    canonicalUnit: "mg/L",
    limit: { kind: "CEILING", value: 2100 },
    limitSource: "Bangladesh ECR 2023 Schedule 12 — effluent discharge standard",
    approvedMethods: [],
    methodSource: "No approved method pair registered — screening only",
  },
};

export interface UnitSpec {
  family: "concentration" | "pH" | "color" | "flow" | "energy" | "specific_energy" | "length";
  /** Multiplicative factor to the parameter's canonical unit. */
  toCanonical: number;
}

export const UNIT_REGISTRY: Record<UnitCode, UnitSpec> = {
  "mg/L": { family: "concentration", toCanonical: 1 },
  "µg/L": { family: "concentration", toCanonical: 0.001 },
  pH: { family: "pH", toCanonical: 1 },
  "Pt-Co": { family: "color", toCanonical: 1 },
  "m³/h": { family: "flow", toCanonical: 1 },
  m: { family: "length", toCanonical: 1 },
  kWh: { family: "energy", toCanonical: 1 },
  "kWh/m³": { family: "specific_energy", toCanonical: 1 },
};

export interface SamplingPointSpec {
  id: SamplingPointId;
  label: string;
  streamRole: StreamRole;
}

export const SAMPLING_POINT_REGISTRY: Record<SamplingPointId, SamplingPointSpec> = {
  EQ_INLET: { id: "EQ_INLET", label: "Equalization / plant inlet", streamRole: "INFLUENT" },
  PRIMARY_OUT: { id: "PRIMARY_OUT", label: "Primary lamella outlet", streamRole: "INTERMEDIATE" },
  AERATION_BASIN: { id: "AERATION_BASIN", label: "Aeration basin", streamRole: "INTERMEDIATE" },
  SECONDARY_OUT: { id: "SECONDARY_OUT", label: "Secondary clarifier outlet", streamRole: "INTERMEDIATE" },
  FINAL_OUTFALL: { id: "FINAL_OUTFALL", label: "Final outfall (DoE Station 01)", streamRole: "EFFLUENT" },
};

/** Influent/effluent alignment for removal-efficiency comparisons. */
export const REMOVAL_PAIR = {
  influent: "EQ_INLET" as SamplingPointId,
  effluent: "FINAL_OUTFALL" as SamplingPointId,
  source: "Plant treatment-train registry: inlet equalization → tertiary final outfall",
};

export interface ComparisonWindowConfig {
  /** Max |Δt| for sensor-vs-lab benchmark comparisons. */
  benchmarkMaxDeltaHours: number;
  /** Expected influent→effluent lag for removal comparisons (sum of stage HRTs). */
  removalExpectedLagHours: number;
  removalToleranceHours: number;
  source: string;
}

export const COMPARISON_WINDOW_CONFIG: ComparisonWindowConfig = {
  benchmarkMaxDeltaHours: 4,
  removalExpectedLagHours: 30.2,
  removalToleranceHours: 8,
  source:
    "Plant QA/QC default (benchmark ±4 h) and summed stage HRTs 6.5+0.8+2.2+16.0+3.5+1.2 = 30.2 h ± 8 h from the Apex Textile Mills Unit #02 treatment-train registry. Plant-configurable, not statutory.",
};

/** Mandatory metadata per record role (Rule R7). `value` covers presence; physical validity is also R7. */
export const COMPLETENESS_REQUIREMENTS: Record<RecordRole, string[]> = {
  ONLINE_SENSOR: [
    "parameter",
    "unit",
    "value",
    "samplingPoint",
    "streamRole",
    "sampleType",
    "method",
    "collectedAt",
    "calibrationCertificateId",
    "provenance",
  ],
  LAB_BENCH: [
    "parameter",
    "unit",
    "value",
    "samplingPoint",
    "streamRole",
    "sampleType",
    "method",
    "collectedAt",
    "analystId",
    "labAccreditation",
    "provenance",
  ],
  RETEST: [
    "parameter",
    "unit",
    "value",
    "samplingPoint",
    "streamRole",
    "sampleType",
    "method",
    "collectedAt",
    "analystId",
    "labAccreditation",
    "provenance",
  ],
};

/**
 * Plant-specific hydraulic design capacity for plausibility screening.
 * Derived from the plant record — NEVER a universal number such as "200 m³/h".
 */
export interface PlantCapacityConfig {
  plantId: string;
  hydraulicDesignM3Hr: number;
  source: string;
}

export const PLANT_CAPACITY: PlantCapacityConfig = {
  plantId: "etp-apex-gazipur-02",
  hydraulicDesignM3Hr: Number((5000 / 24).toFixed(1)), // 208.3 m³/h
  source: "PlantSummary.designCapacityM3Day = 5000 m³/day ÷ 24 h (Apex Textile Mills Unit #02 plant record)",
};

export interface PlausibilityThresholds {
  repeatedIdenticalMinRepeats: number;
  repeatedIdenticalSource: string;
  specificEnergyFloorKwhM3: number;
  specificEnergyFloorSource: string;
}

export const PLAUSIBILITY_THRESHOLDS: PlausibilityThresholds = {
  repeatedIdenticalMinRepeats: 3,
  repeatedIdenticalSource: "Plant QA/QC screening default — three identical decimal readouts across shifts warrant verification",
  specificEnergyFloorKwhM3: 0.05,
  specificEnergyFloorSource:
    "Plant SCADA specific-energy baseline (kWh/m³ treated) — below-floor with recorded flow suggests pumps offline or metering loss. Plant-configurable.",
};

/** Materiality for "no material change" resolution judgements (Core 03). */
export const MATERIALITY_CONFIG = {
  percentOfLimit: 5,
  source:
    "QA practice default — a shift smaller than 5% of the applicable statutory limit is not treated as material. Configurable per plant; not a statutory value.",
};
