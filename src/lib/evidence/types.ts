// ============================================================================
// Core 01 — Evidence Gate & Sample Comparability Engine — domain types.
// Pure TypeScript. No React imports, no side effects. Deterministic only.
// NOTE: no TS enums/namespaces — this module is executed directly by
// `node --test` via native type-stripping (Node 24).
// ============================================================================

export type ParameterCode = "PH" | "COD" | "BOD5" | "TSS" | "DO" | "COLOR" | "TDS";

export type UnitCode = "mg/L" | "µg/L" | "pH" | "Pt-Co" | "m³/h" | "m" | "kWh" | "kWh/m³";

export type SamplingPointId =
  | "EQ_INLET"
  | "PRIMARY_OUT"
  | "AERATION_BASIN"
  | "SECONDARY_OUT"
  | "FINAL_OUTFALL";

export type StreamRole = "INFLUENT" | "INTERMEDIATE" | "EFFLUENT";

export type SampleType = "GRAB" | "COMPOSITE_24H";

export type MeasurementMethodId =
  | "ONLINE_UV_VIS_COD"
  | "ONLINE_OPTICAL_DO"
  | "ONLINE_IR_TSS"
  | "ONLINE_GLASS_PH"
  | "LAB_SM5220D_COD"
  | "LAB_SM5210B_BOD"
  | "LAB_SM2540D_TSS"
  | "LAB_WINKLER_DO"
  | "LAB_BENCH_METER_PH"
  | "LAB_SPECTROPHOTOMETRIC_COLOR";

/** Role the record plays in a comparison. */
export type RecordRole = "ONLINE_SENSOR" | "LAB_BENCH" | "RETEST";

/**
 * Traceable origin of a measurement. A record without provenance of an
 * acceptable kind can never take part in a comparative calculation (Rule R8).
 */
export type ProvenanceSource =
  | { kind: "LAB_LOG"; registerId: string; approved: boolean }
  | { kind: "MODBUS_REGISTER"; registerRef: string; tamperEvident: boolean }
  | {
      kind: "SIMULATED_PDF_INTAKE";
      documentRef: string;
      analystConfirmed: boolean;
      note: "SIMULATED EXTRACTION — fields are template data, not machine OCR output";
    }
  | { kind: "MANUAL_ENTRY"; enteredBy: string };

export interface MeasurementRecord {
  id: string;
  role: RecordRole;
  parameter: ParameterCode | null; // null => mandatory metadata missing
  unit: UnitCode | null;
  /** Raw recorded value. null => not recorded. Physical validity is rule-checked. */
  value: number | null;
  samplingPoint: SamplingPointId | null;
  streamRole: StreamRole | null;
  sampleType: SampleType | null;
  method: MeasurementMethodId | null;
  /** ISO-8601 instant of sample collection (NOT a display string). */
  collectedAt: string | null;
  /** Mandatory for LAB_BENCH / RETEST records (Rule R7). */
  analystId: string | null;
  /** Accredited laboratory identity, e.g. "ABC Env. Labs (ISO/IEC 17025)". */
  labAccreditation: string | null;
  /** Mandatory for ONLINE_SENSOR records (Rule R7). */
  calibrationCertificateId: string | null;
  provenance: ProvenanceSource | null;
  /** Human-facing pointer, e.g. sensor tag AIT-601 or bench log id. */
  sourceRef: string;
}

export type RuleId =
  | "R1_PARAMETER"
  | "R2_UNIT"
  | "R3_SAMPLING_POINT"
  | "R4_REPORTING_WINDOW"
  | "R5_METHOD"
  | "R6_SAMPLE_TYPE"
  | "R7_COMPLETENESS_VALIDITY"
  | "R8_PROVENANCE";

/**
 * Why a rule failed. Drives the deterministic outcome:
 *  - INVALID        => INVALID_MEASUREMENT
 *  - METADATA       => INSUFFICIENT_METADATA
 *  - COMPARABILITY  => CANNOT_COMPARE_YET
 */
export type FailureCategory = "INVALID" | "METADATA" | "COMPARABILITY";

export interface RuleResult {
  ruleId: RuleId;
  ruleName: string;
  passed: boolean;
  /** null when passed. */
  failureCategory: FailureCategory | null;
  reason: string;
  /** Required corrective input(s) shown in the UI when the rule fails. */
  requiredCorrectiveInput: string[];
  /** Traceable references (config source, record ids, standards). */
  sourceReferences: string[];
}

export type ComparisonOutcome =
  | "COMPARABLE"
  | "CANNOT_COMPARE_YET"
  | "INSUFFICIENT_METADATA"
  | "INVALID_MEASUREMENT";

/** What kind of comparison is being attempted. */
export type ComparisonKind = "SENSOR_VS_LAB_BENCHMARK" | "REMOVAL_EFFICIENCY";

export interface ComparisonInput {
  kind: ComparisonKind;
  /** For SENSOR_VS_LAB_BENCHMARK: the online reading. For REMOVAL_EFFICIENCY: the INFLUENT record. */
  a: MeasurementRecord;
  /** For SENSOR_VS_LAB_BENCHMARK: the lab record. For REMOVAL_EFFICIENCY: the EFFLUENT record. */
  b: MeasurementRecord;
}

export interface ComputedValue {
  kind: ComparisonKind;
  label: string;
  value: number;
  unit: string;
  formula: string;
}

export interface ComparisonResult {
  outcome: ComparisonOutcome;
  blocked: boolean;
  ruleResults: RuleResult[];
  failedRuleIds: RuleId[];
  /** Exact missing information, aggregated from failed rules. */
  missingInformation: string[];
  requiredCorrectiveInputs: string[];
  /**
   * true  => recalculation may proceed once the listed metadata is corrected.
   * false => the measurement(s) themselves are invalid; re-sampling required.
   */
  recalculationAllowed: boolean;
  /** Only ever non-null when outcome === "COMPARABLE". */
  computedValue: ComputedValue | null;
  /** Human-readable explanation of why no comparative value was produced. */
  valueBlockedReason: string | null;
}

// ---------------------------------------------------------------------------
// Plausibility flags (deterministic screening; label is always VERIFY)
// ---------------------------------------------------------------------------

export type PlausibilityCheckId =
  | "P1_REPEATED_IDENTICAL_VALUES"
  | "P2_FLOW_ABOVE_DESIGN_CAPACITY"
  | "P3_ENERGY_VS_FLOW_DISCONNECT"
  | "P4_CANNOT_ASSESS";

export type PlausibilityStatus = "FLAGGED" | "OK" | "CANNOT_ASSESS";

export interface PlausibilityFlag {
  checkId: PlausibilityCheckId;
  /** Fixed label per project rule — screening asks to verify, never accuses. */
  label: "VERIFY";
  status: PlausibilityStatus;
  reason: string;
  evidenceRefs: string[];
  /** Traceable source of the threshold/context used for this check. */
  configSource: string;
  /** Present only when status === "CANNOT_ASSESS". */
  cannotAssessBecause?: string[];
}
