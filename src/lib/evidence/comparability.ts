// ============================================================================
// Core 01 — Eight-point deterministic comparability engine.
//
// Pure functions. Given two MeasurementRecords it decides whether a
// comparative calculation is scientifically defensible, and only computes a
// value when every rule passes. Never throws on data problems — it reports.
// ============================================================================

import {
  COMPARISON_WINDOW_CONFIG,
  COMPLETENESS_REQUIREMENTS,
  PARAMETER_REGISTRY,
  REMOVAL_PAIR,
  UNIT_REGISTRY,
} from "./config.ts";
import type {
  ComparisonInput,
  ComparisonResult,
  ComparisonOutcome,
  ComputedValue,
  FailureCategory,
  MeasurementRecord,
  ParameterCode,
  RuleResult,
  RuleId,
} from "./types.ts";

const RULE_NAMES: Record<RuleId, string> = {
  R1_PARAMETER: "Parameter identity",
  R2_UNIT: "Unit compatibility",
  R3_SAMPLING_POINT: "Sampling point & stream alignment",
  R4_REPORTING_WINDOW: "Reporting window / hydraulic retention",
  R5_METHOD: "Measurement method compatibility",
  R6_SAMPLE_TYPE: "Sample type appropriateness",
  R7_COMPLETENESS_VALIDITY: "Metadata completeness & measurement validity",
  R8_PROVENANCE: "Traceable provenance",
};

function fail(
  ruleId: RuleId,
  failureCategory: FailureCategory,
  reason: string,
  corrective: string[] = [],
  sources: string[] = [],
): RuleResult {
  return {
    ruleId,
    ruleName: RULE_NAMES[ruleId],
    passed: false,
    failureCategory,
    reason,
    requiredCorrectiveInput: corrective,
    sourceReferences: sources,
  };
}

function pass(ruleId: RuleId, reason: string, sources: string[] = []): RuleResult {
  return {
    ruleId,
    ruleName: RULE_NAMES[ruleId],
    passed: true,
    failureCategory: null,
    reason,
    requiredCorrectiveInput: [],
    sourceReferences: sources,
  };
}

function hoursBetween(isoA: string | null, isoB: string | null): number | null {
  if (isoA === null || isoB === null) return null;
  const a = Date.parse(isoA);
  const b = Date.parse(isoB);
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  return Math.abs(a - b) / 3_600_000;
}

function toCanonical(rec: MeasurementRecord): number | null {
  if (rec.value === null || rec.unit === null) return null;
  const spec = UNIT_REGISTRY[rec.unit];
  if (!spec) return null;
  return rec.value * spec.toCanonical;
}

/** Physical validity of a present (non-null) value for the given parameter. */
function isPhysicallyValid(parameter: ParameterCode, value: number): { ok: boolean; reason?: string } {
  if (!Number.isFinite(value)) {
    return { ok: false, reason: "value is not a finite number" };
  }
  if (parameter === "PH") {
    if (value < 0 || value > 14) {
      return { ok: false, reason: `pH ${value} outside physical range 0–14` };
    }
    return { ok: true };
  }
  // Concentration-type parameters (COD, BOD5, TSS, DO, COLOR, TDS):
  if (value < 0) {
    return { ok: false, reason: `${PARAMETER_REGISTRY[parameter].label} cannot be negative (recorded ${value})` };
  }
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Individual rules
// ---------------------------------------------------------------------------

function ruleParameter(a: MeasurementRecord, b: MeasurementRecord): RuleResult {
  const src = ["ComparisonInput.a", "ComparisonInput.b"];
  if (a.parameter === null || b.parameter === null) {
    return fail(
      "R1_PARAMETER",
      "METADATA",
      "Parameter not recorded on one or both measurements.",
      ["Record the canonical parameter code (e.g. COD) on both measurements"],
      src,
    );
  }
  if (a.parameter !== b.parameter) {
    return fail(
      "R1_PARAMETER",
      "COMPARABILITY",
      `Parameters differ: ${a.parameter} vs ${b.parameter}. These are different chemical entities.`,
      ["Select two measurements of the identical parameter"],
      [...src, "PARAMETER_REGISTRY"],
    );
  }
  return pass("R1_PARAMETER", `Both records measure ${PARAMETER_REGISTRY[a.parameter].label}.`, [
    ...src,
    "PARAMETER_REGISTRY",
  ]);
}

function ruleUnit(a: MeasurementRecord, b: MeasurementRecord): RuleResult {
  if (a.unit === null || b.unit === null) {
    return fail("R2_UNIT", "METADATA", "Unit of measure missing on one or both records.", [
      "Record the measurement unit on both measurements",
    ]);
  }
  const specA = UNIT_REGISTRY[a.unit];
  const specB = UNIT_REGISTRY[b.unit];
  if (!specA || !specB) {
    const unknown = !specA ? a.unit : b.unit;
    return fail("R2_UNIT", "COMPARABILITY", `Unit "${unknown}" is not in the unit registry.`, [
      "Use a registered unit (mg/L, µg/L, pH, Pt-Co, m³/h, m, kWh, kWh/m³) or extend the registry with a conversion factor",
    ]);
  }
  if (a.parameter !== null) {
    const canonicalFamily = PARAMETER_REGISTRY[a.parameter].canonicalUnit;
    const familyOf = (UNIT_REGISTRY as Record<string, { family: string; toCanonical: number }>)[canonicalUnitOf(canonicalFamily)]?.family;
    if (familyOf && (specA.family !== familyOf || specB.family !== familyOf)) {
      return fail(
        "R2_UNIT",
        "COMPARABILITY",
        `Unit family mismatch: ${a.unit}/${b.unit} are not units of ${canonicalFamily}.`,
        ["Use units dimensionally compatible with the parameter's canonical unit"],
      );
    }
  }
  if (specA.family !== specB.family) {
    return fail(
      "R2_UNIT",
      "COMPARABILITY",
      `Units are mathematically incompatible: ${a.unit} (${specA.family}) vs ${b.unit} (${specB.family}).`,
      ["Use units from the same dimensional family"],
    );
  }
  return pass(
    "R2_UNIT",
    a.unit === b.unit
      ? `Identical units (${a.unit}).`
      : `Compatible units (${a.unit} → ${b.unit}) with registered conversion factors.`,
  );
}

function canonicalUnitOf(unit: string): string {
  return unit;
}

function ruleSamplingPoint(input: ComparisonInput, a: MeasurementRecord, b: MeasurementRecord): RuleResult {
  if (a.samplingPoint === null || b.samplingPoint === null || a.streamRole === null || b.streamRole === null) {
    return fail("R3_SAMPLING_POINT", "METADATA", "Sampling point or stream role missing on one or both records.", [
      "Record sampling point and stream role (INFLUENT/INTERMEDIATE/EFFLUENT) on both measurements",
    ]);
  }
  if (input.kind === "SENSOR_VS_LAB_BENCHMARK") {
    if (a.samplingPoint !== b.samplingPoint) {
      return fail(
        "R3_SAMPLING_POINT",
        "COMPARABILITY",
        `Benchmark requires the same sampling point: ${a.samplingPoint} vs ${b.samplingPoint}.`,
        ["Select an online reading and a lab result taken at the same sampling point"],
        ["SAMPLING_POINT_REGISTRY"],
      );
    }
    if (a.streamRole !== b.streamRole) {
      return fail(
        "R3_SAMPLING_POINT",
        "COMPARABILITY",
        `Stream role mismatch at the same point: ${a.streamRole} vs ${b.streamRole}.`,
        ["Correct the stream role metadata on one of the records"],
        ["SAMPLING_POINT_REGISTRY"],
      );
    }
    return pass("R3_SAMPLING_POINT", `Both records from ${a.samplingPoint} (${a.streamRole}).`, [
      "SAMPLING_POINT_REGISTRY",
    ]);
  }
  // REMOVAL_EFFICIENCY: a must be the registered influent point, b the effluent point.
  const correctPair = a.samplingPoint === REMOVAL_PAIR.influent && b.samplingPoint === REMOVAL_PAIR.effluent;
  if (!correctPair) {
    return fail(
      "R3_SAMPLING_POINT",
      "COMPARABILITY",
      `Removal efficiency requires influent ${REMOVAL_PAIR.influent} (input A) paired with effluent ${REMOVAL_PAIR.effluent} (input B); received ${a.samplingPoint} → ${b.samplingPoint}.`,
      [
        `Assign the ${REMOVAL_PAIR.influent} record to input A and the ${REMOVAL_PAIR.effluent} record to input B`,
      ],
      ["REMOVAL_PAIR", "SAMPLING_POINT_REGISTRY"],
    );
  }
  if (a.streamRole !== "INFLUENT" || b.streamRole !== "EFFLUENT") {
    return fail(
      "R3_SAMPLING_POINT",
      "COMPARABILITY",
      `Stream roles do not match the sampling points: A=${a.streamRole}, B=${b.streamRole}.`,
      ["Correct stream role metadata so A=INFLUENT and B=EFFLUENT"],
      ["REMOVAL_PAIR"],
    );
  }
  return pass("R3_SAMPLING_POINT", `Aligned removal pair ${a.samplingPoint} → ${b.samplingPoint}.`, [
    "REMOVAL_PAIR",
  ]);
}

function ruleReportingWindow(input: ComparisonInput, a: MeasurementRecord, b: MeasurementRecord): RuleResult {
  const delta = hoursBetween(a.collectedAt, b.collectedAt);
  if (delta === null) {
    return fail("R4_REPORTING_WINDOW", "METADATA", "Collection timestamp missing or unparseable on one or both records (must be ISO-8601).", [
      "Record ISO-8601 collection timestamps on both measurements",
    ]);
  }
  const cfg = COMPARISON_WINDOW_CONFIG;
  if (input.kind === "SENSOR_VS_LAB_BENCHMARK") {
    if (delta > cfg.benchmarkMaxDeltaHours) {
      return fail(
        "R4_REPORTING_WINDOW",
        "COMPARABILITY",
        `Reporting period mismatch: measurements are ${delta.toFixed(1)} h apart; the benchmark window is ≤ ${cfg.benchmarkMaxDeltaHours} h.`,
        [
          `Compare readings collected within ${cfg.benchmarkMaxDeltaHours} h of each other, or extend the window with documented justification`,
        ],
        ["COMPARISON_WINDOW_CONFIG"],
      );
    }
    return pass("R4_REPORTING_WINDOW", `Measurements ${delta.toFixed(1)} h apart (≤ ${cfg.benchmarkMaxDeltaHours} h window).`, [
      "COMPARISON_WINDOW_CONFIG",
    ]);
  }
  // REMOVAL_EFFICIENCY: expected hydraulic lag with tolerance.
  if (a.collectedAt === null || b.collectedAt === null) {
    return fail("R4_REPORTING_WINDOW", "METADATA", "Collection timestamp missing.", []); // unreachable (delta null guard) — kept for exhaustiveness
  }
  const lag = (Date.parse(b.collectedAt) - Date.parse(a.collectedAt)) / 3_600_000;
  const lower = cfg.removalExpectedLagHours - cfg.removalToleranceHours;
  const upper = cfg.removalExpectedLagHours + cfg.removalToleranceHours;
  if (lag < lower || lag > upper) {
    return fail(
      "R4_REPORTING_WINDOW",
      "COMPARABILITY",
      `Hydraulic retention window mismatch: effluent was collected ${lag.toFixed(1)} h after the influent sample; the defensible window is ${lower}–${upper} h (HRT ${cfg.removalExpectedLagHours} h ± ${cfg.removalToleranceHours} h).`,
      [
        "Sample influent and effluent so the lag matches the plant's hydraulic retention window",
      ],
      ["COMPARISON_WINDOW_CONFIG"],
    );
  }
  return pass("R4_REPORTING_WINDOW", `Influent→effluent lag ${lag.toFixed(1)} h within ${lower}–${upper} h window.`, [
    "COMPARISON_WINDOW_CONFIG",
  ]);
}

function ruleMethod(input: ComparisonInput, a: MeasurementRecord, b: MeasurementRecord): RuleResult {
  if (a.method === null || b.method === null) {
    return fail("R5_METHOD", "METADATA", "Measurement method missing on one or both records.", [
      "Record the analytical method on both measurements",
    ]);
  }
  if (a.parameter === null) {
    return fail("R5_METHOD", "METADATA", "Parameter missing — method compatibility cannot be evaluated.", []); // R1 also fails; keep ordering simple
  }
  const spec = PARAMETER_REGISTRY[a.parameter];
  const approved = spec.approvedMethods;
  if (input.kind === "SENSOR_VS_LAB_BENCHMARK") {
    const isRegisteredPair =
      approved.includes(a.method) && approved.includes(b.method) && a.method !== b.method;
    if (!isRegisteredPair) {
      return fail(
        "R5_METHOD",
        "COMPARABILITY",
        `Method pair not compatible for ${spec.label}: ${a.method} vs ${b.method}.`,
        [
          `Use a registered method pair for ${spec.label} (approved: ${approved.join(", ")})`,
        ],
        ["METHOD_SOURCE", "PARAMETER_REGISTRY"],
      );
    }
    return pass("R5_METHOD", `Registered method pair for ${spec.label}: ${a.method} + ${b.method}.`, [
      spec.methodSource,
    ]);
  }
  // REMOVAL_EFFICIENCY: both methods must be approved for the parameter.
  const bothApproved = approved.includes(a.method) && approved.includes(b.method);
  if (!bothApproved) {
    return fail(
      "R5_METHOD",
      "COMPARABILITY",
      `Method(s) not approved for ${spec.label}: ${a.method}, ${b.method}.`,
      [`Measure both points with approved methods: ${approved.join(", ")}`],
      ["PARAMETER_REGISTRY"],
    );
  }
  return pass("R5_METHOD", `Both points measured with approved ${spec.label} methods.`, [spec.methodSource]);
}

function ruleSampleType(input: ComparisonInput, a: MeasurementRecord, b: MeasurementRecord): RuleResult {
  if (a.sampleType === null || b.sampleType === null) {
    return fail("R6_SAMPLE_TYPE", "METADATA", "Sample type missing on one or both records.", [
      "Record whether each sample is GRAB or COMPOSITE_24H",
    ]);
  }
  if (input.kind === "SENSOR_VS_LAB_BENCHMARK") {
    if (a.sampleType !== b.sampleType) {
      return fail(
        "R6_SAMPLE_TYPE",
        "COMPARABILITY",
        `Sample types differ: ${a.sampleType} vs ${b.sampleType}. A 24-h composite average must not be compared directly against a single grab sample.`,
        ["Compare like with like: grab-vs-grab or composite-vs-composite"],
      );
    }
    return pass("R6_SAMPLE_TYPE", `Like-for-like sample types (${a.sampleType}).`);
  }
  // REMOVAL_EFFICIENCY: the hydraulic lag spans the composite window.
  if (a.sampleType !== "COMPOSITE_24H" || b.sampleType !== "COMPOSITE_24H") {
    return fail(
      "R6_SAMPLE_TYPE",
      "COMPARABILITY",
      `Removal efficiency requires 24-h composites on both points (received ${a.sampleType}/${b.sampleType}) because the ${COMPARISON_WINDOW_CONFIG.removalExpectedLagHours} h retention spans the composite window.`,
      ["Use 24-h flow-weighted composites for influent and effluent"],
    );
  }
  return pass("R6_SAMPLE_TYPE", "24-h composites on both points.");
}

function ruleCompletenessValidity(input: ComparisonInput, a: MeasurementRecord, b: MeasurementRecord): RuleResult {
  const missingBoth: string[] = [];
  for (const [label, rec] of [
    ["Input A", a],
    ["Input B", b],
  ] as const) {
    const required = COMPLETENESS_REQUIREMENTS[rec.role];
    for (const field of required) {
      const v = (rec as unknown as Record<string, unknown>)[field];
      if (v === null || v === undefined) {
        missingBoth.push(`${label} (${rec.role}, ${rec.sourceRef}): missing ${field}`);
      }
    }
    if (rec.value !== null && rec.parameter !== null) {
      if (input.kind === "REMOVAL_EFFICIENCY" && rec.streamRole === "INFLUENT" && rec.value <= 0) {
        return fail(
          "R7_COMPLETENESS_VALIDITY",
          "INVALID",
          `${label} (${rec.sourceRef}): Influent concentration must be strictly positive (> 0) to compute removal efficiency denominator.`,
          ["Re-sample influent — zero concentration cannot serve as a removal denominator"],
          ["PARAMETER_REGISTRY"],
        );
      }
      const validity = isPhysicallyValid(rec.parameter, rec.value);
      if (!validity.ok) {
        return fail(
          "R7_COMPLETENESS_VALIDITY",
          "INVALID",
          `${label} (${rec.sourceRef}): ${validity.reason}.`,
          ["Re-analyse or re-transmit the measurement — an invalid value cannot be recalculated"],
          ["PARAMETER_REGISTRY"],
        );
      }
    }
  }
  if (missingBoth.length > 0) {
    return fail(
      "R7_COMPLETENESS_VALIDITY",
      "METADATA",
      `Mandatory metadata incomplete: ${missingBoth.length} field(s) missing.`,
      missingBoth.map((m) => `Provide ${m.slice(m.indexOf("missing ") + 8)} — ${m}`),
      ["COMPLETENESS_REQUIREMENTS"],
    );
  }
  return pass("R7_COMPLETENESS_VALIDITY", "All mandatory metadata present; recorded values physically valid.", [
    "COMPLETENESS_REQUIREMENTS",
  ]);
}

function ruleProvenance(a: MeasurementRecord, b: MeasurementRecord): RuleResult {
  for (const [label, rec] of [
    ["Input A", a],
    ["Input B", b],
  ] as const) {
    const p = rec.provenance;
    if (p === null) {
      return fail(
        "R8_PROVENANCE",
        "METADATA",
        `${label} (${rec.sourceRef}) has no provenance reference.`,
        [
          rec.role === "ONLINE_SENSOR"
            ? "Attach the Modbus register reference (tamper-evident source register)"
            : "Attach the approved laboratory log/register ID for this result",
        ],
        ["PROVENANCE_SOURCE"],
      );
    }
    switch (p.kind) {
      case "LAB_LOG":
        if (!p.approved) {
          return fail(
            "R8_PROVENANCE",
            "COMPARABILITY",
            `${label} (${rec.sourceRef}) cites lab log ${p.registerId} which is not yet approved.`,
            ["Obtain supervisor approval for the laboratory log entry"],
          );
        }
        break;
      case "MODBUS_REGISTER":
        if (!p.tamperEvident) {
          return fail(
            "R8_PROVENANCE",
            "COMPARABILITY",
            `${label} (${rec.sourceRef}) cites Modbus register ${p.registerRef} without tamper-evident logging.`,
            ["Enable tamper-evident register logging or source the reading from a verified register"],
          );
        }
        break;
      case "SIMULATED_PDF_INTAKE":
        if (!p.analystConfirmed) {
          return fail(
            "R8_PROVENANCE",
            "COMPARABILITY",
            `${label} (${rec.sourceRef}) originates from simulated PDF extraction without analyst confirmation.`,
            ["Require the analyst to confirm every extracted field before use"],
          );
        }
        break;
      case "MANUAL_ENTRY":
        return fail(
          "R8_PROVENANCE",
          "COMPARABILITY",
          `${label} (${rec.sourceRef}) is a manual entry with no tamper-evident source.`,
          ["Trace the value to an approved lab log or verified instrument register"],
        );
    }
  }
  return pass("R8_PROVENANCE", "Both records trace to tamper-evident or approved sources.");
}

// ---------------------------------------------------------------------------
// Aggregator
// ---------------------------------------------------------------------------

const OUTCOME_BY_CATEGORY: Record<FailureCategory, ComparisonOutcome> = {
  INVALID: "INVALID_MEASUREMENT",
  METADATA: "INSUFFICIENT_METADATA",
  COMPARABILITY: "CANNOT_COMPARE_YET",
};

export function evaluateComparison(input: ComparisonInput): ComparisonResult {
  const ruleResults: RuleResult[] = [
    ruleParameter(input.a, input.b),
    ruleUnit(input.a, input.b),
    ruleSamplingPoint(input, input.a, input.b),
    ruleReportingWindow(input, input.a, input.b),
    ruleMethod(input, input.a, input.b),
    ruleSampleType(input, input.a, input.b),
    ruleCompletenessValidity(input, input.a, input.b),
    ruleProvenance(input.a, input.b),
  ];

  const failed = ruleResults.filter((r) => !r.passed);
  const failedRuleIds = failed.map((r) => r.ruleId);
  const missingInformation = failed.map((r) => r.reason);
  const requiredCorrectiveInputs = failed.flatMap((r) => r.requiredCorrectiveInput);

  let outcome: ComparisonOutcome = "COMPARABLE";
  if (failed.length > 0) {
    const priority: FailureCategory[] = ["INVALID", "METADATA", "COMPARABILITY"];
    const worst = priority.find((cat) => failed.some((r) => r.failureCategory === cat))!;
    outcome = OUTCOME_BY_CATEGORY[worst];
  }

  const blocked = outcome !== "COMPARABLE";
  let computedValue: ComputedValue | null = null;
  let valueBlockedReason: string | null = blocked ? `Blocked by outcome ${outcome}.` : null;

  if (!blocked) {
    const canonicalA = toCanonical(input.a);
    const canonicalB = toCanonical(input.b);
    if (canonicalA === null || canonicalB === null) {
      valueBlockedReason = "Values could not be canonicalised despite a COMPARABLE outcome (engine invariant violated).";
    } else if (input.kind === "SENSOR_VS_LAB_BENCHMARK") {
      const unit = input.a.unit ?? input.b.unit ?? "";
      computedValue = {
        kind: input.kind,
        label: "Sensor vs lab drift delta",
        value: Number((canonicalB - canonicalA).toFixed(4)),
        unit,
        formula: "lab (canonical) − online (canonical)",
      };
    } else {
      if (canonicalA <= 0) {
        // Defensive: R7/R3 should have caught this; never divide by zero.
        valueBlockedReason = "Zero or missing influent denominator — removal efficiency not computable.";
      } else {
        computedValue = {
          kind: input.kind,
          label: "Removal efficiency",
          value: Number((((canonicalA - canonicalB) / canonicalA) * 100).toFixed(2)),
          unit: "%",
          formula: "(influent − effluent) / influent × 100",
        };
      }
    }
    if (computedValue === null && valueBlockedReason === null) {
      valueBlockedReason = "Comparative value withheld.";
    }
  }

  return {
    outcome,
    blocked,
    ruleResults,
    failedRuleIds,
    missingInformation,
    requiredCorrectiveInputs,
    recalculationAllowed: outcome === "INSUFFICIENT_METADATA" || outcome === "CANNOT_COMPARE_YET",
    computedValue,
    valueBlockedReason,
  };
}
