// Core 01 engine tests — eight rules + mandated scenarios.
// Run: npm test  (node:test + native TS type-stripping, zero dependencies)

import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluateComparison } from "../comparability.ts";
import {
  checkEnergyVsFlowDisconnect,
  checkFlowAboveDesignCapacity,
  checkRepeatedIdenticalValues,
  assessOperationalContext,
} from "../plausibility.ts";
import { PARAMETER_REGISTRY, PLANT_CAPACITY } from "../config.ts";
import type { ComparisonInput, MeasurementRecord } from "../types.ts";

// ---------------------------------------------------------------------------
// Helpers — record builders
// ---------------------------------------------------------------------------

const T = (hOffsetFromBase: number, base = Date.UTC(2026, 10, 29, 6, 0, 0)) =>
  new Date(base + hOffsetFromBase * 3_600_000).toISOString();

function online(overrides: Partial<MeasurementRecord> = {}): MeasurementRecord {
  return {
    id: "onl-1",
    role: "ONLINE_SENSOR",
    parameter: "COD",
    unit: "mg/L",
    value: 188.5,
    samplingPoint: "FINAL_OUTFALL",
    streamRole: "EFFLUENT",
    sampleType: "GRAB",
    method: "ONLINE_UV_VIS_COD",
    collectedAt: T(0),
    analystId: null,
    labAccreditation: null,
    calibrationCertificateId: "CAL-2026-1142",
    provenance: { kind: "MODBUS_REGISTER", registerRef: "S7-1500 DB401.DBW12", tamperEvident: true },
    sourceRef: "AIT-601",
    ...overrides,
  };
}

function lab(overrides: Partial<MeasurementRecord> = {}): MeasurementRecord {
  return {
    id: "lab-1",
    role: "LAB_BENCH",
    parameter: "COD",
    unit: "mg/L",
    value: 185.0,
    samplingPoint: "FINAL_OUTFALL",
    streamRole: "EFFLUENT",
    sampleType: "GRAB",
    method: "LAB_SM5220D_COD",
    collectedAt: T(0.5),
    analystId: "AN-TI-4420",
    labAccreditation: "ABC Env. Labs (ISO/IEC 17025)",
    calibrationCertificateId: null,
    provenance: { kind: "LAB_LOG", registerId: "BENCH-REG-2026-0891", approved: true },
    sourceRef: "bench-01",
    ...overrides,
  };
}

function benchmark(input: Partial<ComparisonInput> = {}): ComparisonInput {
  return { kind: "SENSOR_VS_LAB_BENCHMARK", a: online(), b: lab(), ...input };
}

function removal(influent: Partial<MeasurementRecord>, effluent: Partial<MeasurementRecord>): ComparisonInput {
  return {
    kind: "REMOVAL_EFFICIENCY",
    a: online({
      id: "inf-1",
      samplingPoint: "EQ_INLET",
      streamRole: "INFLUENT",
      sampleType: "COMPOSITE_24H",
      method: "LAB_SM5220D_COD",
      role: "LAB_BENCH",
      analystId: "AN-TI-4420",
      labAccreditation: "ABC Env. Labs (ISO/IEC 17025)",
      calibrationCertificateId: null,
      provenance: { kind: "LAB_LOG", registerId: "BENCH-REG-2026-0901", approved: true },
      sourceRef: "bench-inf-01",
      collectedAt: T(0),
      ...influent,
    }),
    b: lab({
      id: "eff-1",
      sampleType: "COMPOSITE_24H",
      collectedAt: T(30),
      ...effluent,
    }),
  };
}

const OUTCOME = (r: { outcome: string }) => r.outcome;
const ruleOf = (r: ReturnType<typeof evaluateComparison>, id: string) =>
  r.ruleResults.find((x) => x.ruleId === id)!;

// ---------------------------------------------------------------------------
// Eight rules individually
// ---------------------------------------------------------------------------

test("R1 parameter: different parameters fail as COMPARABILITY", () => {
  const r = evaluateComparison(benchmark({ b: lab({ parameter: "BOD5", method: "LAB_SM5210B_BOD" }) }));
  assert.equal(ruleOf(r, "R1_PARAMETER").passed, false);
  assert.equal(ruleOf(r, "R1_PARAMETER").failureCategory, "COMPARABILITY");
  assert.equal(OUTCOME(r), "CANNOT_COMPARE_YET");
});

test("R1 parameter: missing parameter fails as METADATA", () => {
  const r = evaluateComparison(benchmark({ b: lab({ parameter: null }) }));
  assert.equal(ruleOf(r, "R1_PARAMETER").failureCategory, "METADATA");
  assert.equal(OUTCOME(r), "INSUFFICIENT_METADATA");
});

test("R2 unit: µg/L vs mg/L are compatible and value converts", () => {
  const r = evaluateComparison(
    benchmark({
      b: lab({ value: 185000, unit: "µg/L" }), // 185 µg/L? No: 185000 µg/L = 185 mg/L
    }),
  );
  assert.equal(ruleOf(r, "R2_UNIT").passed, true);
  assert.equal(r.outcome, "COMPARABLE");
  assert.equal(r.computedValue?.value, -3.5); // lab (185) - online (188.5)
});

test("R2 unit: incompatible families fail", () => {
  const r = evaluateComparison(benchmark({ b: lab({ unit: "Pt-Co" }) }));
  assert.equal(ruleOf(r, "R2_UNIT").passed, false);
  assert.equal(ruleOf(r, "R2_UNIT").failureCategory, "COMPARABILITY");
  assert.equal(OUTCOME(r), "CANNOT_COMPARE_YET");
});

test("R3 sampling point: benchmark across different points fails", () => {
  const r = evaluateComparison(benchmark({ b: lab({ samplingPoint: "SECONDARY_OUT" }) }));
  assert.equal(ruleOf(r, "R3_SAMPLING_POINT").passed, false);
  assert.equal(OUTCOME(r), "CANNOT_COMPARE_YET");
});

test("R3 sampling point: removal with swapped points fails", () => {
  const r = evaluateComparison(
    removal({}, { samplingPoint: "EQ_INLET", streamRole: "INFLUENT" as never }),
  );
  assert.equal(ruleOf(r, "R3_SAMPLING_POINT").passed, false);
});

test("R4 reporting window: benchmark beyond window fails with exact reason", () => {
  const r = evaluateComparison(benchmark({ b: lab({ collectedAt: T(8.5) }) })); // 8.5h apart > 4h
  const rule = ruleOf(r, "R4_REPORTING_WINDOW");
  assert.equal(rule.passed, false);
  assert.match(rule.reason, /Reporting period mismatch/);
  assert.match(rule.reason, /8\.5 h/);
  assert.equal(OUTCOME(r), "CANNOT_COMPARE_YET");
});

test("R4 reporting window: removal lag outside HRT window fails", () => {
  const r = evaluateComparison(removal({}, { collectedAt: T(2) })); // 2h lag vs 22.2–38.2 window
  assert.equal(ruleOf(r, "R4_REPORTING_WINDOW").passed, false);
  assert.match(ruleOf(r, "R4_REPORTING_WINDOW").reason, /Hydraulic retention window mismatch/);
});

test("R5 method: unregistered method pair fails", () => {
  const r = evaluateComparison(
    benchmark({ b: lab({ method: "LAB_SM2540D_TSS" }) }), // TSS gravimetric vs COD online
  );
  assert.equal(ruleOf(r, "R5_METHOD").passed, false);
  assert.equal(OUTCOME(r), "CANNOT_COMPARE_YET");
});

test("R5 method: BOD has no online equivalent — online COD vs BOD lab fails R5", () => {
  const r = evaluateComparison(benchmark({ b: lab({ parameter: "BOD5", method: "LAB_SM5210B_BOD" }) }));
  assert.equal(ruleOf(r, "R5_METHOD").passed, false);
});

test("R6 sample type: composite vs grab benchmark fails", () => {
  const r = evaluateComparison(benchmark({ b: lab({ sampleType: "COMPOSITE_24H" }) }));
  assert.equal(ruleOf(r, "R6_SAMPLE_TYPE").passed, false);
  assert.match(ruleOf(r, "R6_SAMPLE_TYPE").reason, /composite/i);
});

test("R6 sample type: removal requires composites on both points", () => {
  const r = evaluateComparison(removal({ sampleType: "GRAB" }, {}));
  assert.equal(ruleOf(r, "R6_SAMPLE_TYPE").passed, false);
});

test("R7 completeness: missing analyst + accreditation on lab record fails as METADATA", () => {
  const r = evaluateComparison(
    benchmark({
      b: lab({ analystId: null, labAccreditation: null, provenance: lab().provenance }),
    }),
  );
  const rule = ruleOf(r, "R7_COMPLETENESS_VALIDITY");
  assert.equal(rule.passed, false);
  assert.equal(rule.failureCategory, "METADATA");
  assert.equal(OUTCOME(r), "INSUFFICIENT_METADATA");
  assert.ok(rule.requiredCorrectiveInput.length >= 2);
});

test("R7 validity: negative concentration is INVALID_MEASUREMENT", () => {
  const r = evaluateComparison(benchmark({ b: lab({ value: -12 }) }));
  assert.equal(ruleOf(r, "R7_COMPLETENESS_VALIDITY").failureCategory, "INVALID");
  assert.equal(OUTCOME(r), "INVALID_MEASUREMENT");
  assert.equal(r.recalculationAllowed, false); // cannot be fixed by metadata correction
});

test("R7 validity: pH 17.4 outside 0–14 is INVALID", () => {
  const r = evaluateComparison(
    benchmark({
      a: online({ parameter: "PH", unit: "pH", value: 17.4, method: "ONLINE_GLASS_PH" }),
      b: lab({ parameter: "PH", unit: "pH", value: 7.1, method: "LAB_BENCH_METER_PH" }),
    }),
  );
  assert.equal(OUTCOME(r), "INVALID_MEASUREMENT");
});

test("R7 validity: NaN value is INVALID", () => {
  const r = evaluateComparison(benchmark({ b: lab({ value: Number.NaN }) }));
  assert.equal(OUTCOME(r), "INVALID_MEASUREMENT");
});

test("R8 provenance: missing provenance fails as METADATA", () => {
  const r = evaluateComparison(benchmark({ b: lab({ provenance: null }) }));
  assert.equal(ruleOf(r, "R8_PROVENANCE").passed, false);
  assert.equal(ruleOf(r, "R8_PROVENANCE").failureCategory, "METADATA");
  assert.equal(OUTCOME(r), "INSUFFICIENT_METADATA");
});

test("R8 provenance: unapproved lab log and manual entry fail as COMPARABILITY", () => {
  const unapproved = evaluateComparison(
    benchmark({ b: lab({ provenance: { kind: "LAB_LOG", registerId: "X", approved: false } }) }),
  );
  assert.equal(OUTCOME(unapproved), "CANNOT_COMPARE_YET");
  const manual = evaluateComparison(
    benchmark({ b: lab({ provenance: { kind: "MANUAL_ENTRY", enteredBy: "op" } }) }),
  );
  assert.equal(OUTCOME(manual), "CANNOT_COMPARE_YET");
});

test("R8 provenance: simulated PDF intake passes only when analyst-confirmed", () => {
  const ok = evaluateComparison(
    benchmark({
      b: lab({
        provenance: {
          kind: "SIMULATED_PDF_INTAKE",
          documentRef: "LAB-CERT-2026-11-30.pdf",
          analystConfirmed: true,
          note: "SIMULATED EXTRACTION — fields are template data, not machine OCR output",
        },
      }),
    }),
  );
  assert.equal(OUTCOME(ok), "COMPARABLE");
  const unconfirmed = evaluateComparison(
    benchmark({
      b: lab({
        provenance: {
          kind: "SIMULATED_PDF_INTAKE",
          documentRef: "LAB-CERT-2026-11-30.pdf",
          analystConfirmed: false,
          note: "SIMULATED EXTRACTION — fields are template data, not machine OCR output",
        },
      }),
    }),
  );
  assert.equal(OUTCOME(unconfirmed), "CANNOT_COMPARE_YET");
});

// ---------------------------------------------------------------------------
// Mandated scenarios
// ---------------------------------------------------------------------------

test("Fully comparable benchmark yields drift delta", () => {
  const r = evaluateComparison(benchmark());
  assert.equal(r.outcome, "COMPARABLE");
  assert.equal(r.blocked, false);
  assert.equal(r.computedValue?.value, -3.5);
  assert.equal(r.computedValue?.unit, "mg/L");
  assert.equal(r.failedRuleIds.length, 0);
});

test("Fully comparable removal yields removal efficiency", () => {
  const r = evaluateComparison(removal({ value: 400 }, { value: 100, collectedAt: T(30) }));
  assert.equal(r.outcome, "COMPARABLE");
  assert.equal(r.computedValue?.value, 75);
  assert.equal(r.computedValue?.unit, "%");
});

test("Multiple simultaneous failures are all reported", () => {
  const r = evaluateComparison(
    benchmark({
      b: lab({
        parameter: "TSS",
        unit: "Pt-Co",
        method: "LAB_SM2540D_TSS",
        sampleType: "COMPOSITE_24H",
        samplingPoint: "AERATION_BASIN",
        collectedAt: T(20),
        analystId: null,
      }),
    }),
  );
  const failed = r.failedRuleIds;
  for (const id of ["R1_PARAMETER", "R2_UNIT", "R3_SAMPLING_POINT", "R4_REPORTING_WINDOW", "R5_METHOD", "R6_SAMPLE_TYPE", "R7_COMPLETENESS_VALIDITY"]) {
    assert.ok(failed.includes(id as never), `expected ${id} among failures, got ${failed.join(",")}`);
  }
  assert.equal(OUTCOME(r), "INSUFFICIENT_METADATA"); // metadata failure has precedence over comparability
});

test("Zero influent denominator blocks removal efficiency without a percentage", () => {
  const r = evaluateComparison(removal({ value: 0 }, {}));
  assert.notEqual(r.outcome, "COMPARABLE");
  assert.equal(r.computedValue, null);
});

test("Missing influent value blocks removal without a percentage", () => {
  const r = evaluateComparison(removal({ value: null }, {}));
  assert.notEqual(r.outcome, "COMPARABLE");
  assert.equal(r.computedValue, null);
});

test("Blocking behaviour: no value is ever produced when blocked", () => {
  const r = evaluateComparison(benchmark({ b: lab({ collectedAt: T(9) }) }));
  assert.equal(r.blocked, true);
  assert.equal(r.computedValue, null);
  assert.ok(r.valueBlockedReason !== null);
  assert.ok(r.missingInformation.length > 0);
  assert.ok(r.requiredCorrectiveInputs.length > 0);
});

test("Recalculation after metadata correction becomes comparable", () => {
  const first = evaluateComparison(
    benchmark({
      b: lab({
        analystId: null,
        labAccreditation: null,
        provenance: { kind: "LAB_LOG", registerId: "BENCH-REG-2026-0891", approved: false },
        collectedAt: T(9),
      }),
    }),
  );
  assert.equal(first.blocked, true);
  assert.equal(first.recalculationAllowed, true); // fixable by metadata correction

  const corrected = evaluateComparison(benchmark()); // same records, metadata completed
  assert.equal(corrected.outcome, "COMPARABLE");
  assert.equal(corrected.computedValue?.value, -3.5);
});

test("DO floor is encoded as FLOOR in the registry (never inverted)", () => {
  assert.equal(PARAMETER_REGISTRY.DO.limit.kind, "FLOOR");
  assert.equal(PARAMETER_REGISTRY.DO.limit.value, 2.0);
});

test("Plant design capacity is derived from the plant record, not a universal constant", () => {
  assert.equal(PLANT_CAPACITY.plantId, "etp-apex-gazipur-02");
  assert.equal(PLANT_CAPACITY.hydraulicDesignM3Hr, 208.3);
  assert.match(PLANT_CAPACITY.source, /designCapacityM3Day/);
});

// ---------------------------------------------------------------------------
// Plausibility checks
// ---------------------------------------------------------------------------

test("P1 flags three identical consecutive readouts", () => {
  const series = [
    { sensorTag: "AIT-402", value: 1.55, ref: "r1" },
    { sensorTag: "AIT-402", value: 1.55, ref: "r2" },
    { sensorTag: "AIT-402", value: 1.55, ref: "r3" },
    { sensorTag: "AIT-402", value: 1.61, ref: "r4" },
  ];
  const f = checkRepeatedIdenticalValues(series);
  assert.equal(f.status, "FLAGGED");
  assert.equal(f.label, "VERIFY");
  assert.deepEqual(f.evidenceRefs, ["r1", "r2", "r3"]);
});

test("P1 stays OK when values vary", () => {
  const f = checkRepeatedIdenticalValues([
    { sensorTag: "AIT-402", value: 1.55, ref: "r1" },
    { sensorTag: "AIT-402", value: 1.56, ref: "r2" },
    { sensorTag: "AIT-402", value: 1.57, ref: "r3" },
  ]);
  assert.equal(f.status, "OK");
});

test("P1 cannot assess without a series", () => {
  const f = checkRepeatedIdenticalValues([]);
  assert.equal(f.status, "CANNOT_ASSESS");
  assert.ok(f.cannotAssessBecause !== undefined);
});

test("P2 flags flow above derived plant capacity; cannot assess without capacity", () => {
  const flagged = checkFlowAboveDesignCapacity(260, {
    m3h: PLANT_CAPACITY.hydraulicDesignM3Hr,
    source: PLANT_CAPACITY.source,
  });
  assert.equal(flagged.status, "FLAGGED");
  assert.equal(flagged.label, "VERIFY");
  const ok = checkFlowAboveDesignCapacity(180, { m3h: 208.3, source: "x" });
  assert.equal(ok.status, "OK");
  const noCapacity = checkFlowAboveDesignCapacity(260, null);
  assert.equal(noCapacity.status, "CANNOT_ASSESS");
  const noFlow = checkFlowAboveDesignCapacity(null, { m3h: 208.3, source: "x" });
  assert.equal(noFlow.status, "CANNOT_ASSESS");
});

test("P3 flags energy-vs-flow disconnect; cannot assess with missing context", () => {
  const flagged = checkEnergyVsFlowDisconnect({ flowM3H: 168.4, specificEnergyKwhM3: 0.01 });
  assert.equal(flagged.status, "FLAGGED");
  assert.match(flagged.reason, /bypassed|pumps/i);
  const ok = checkEnergyVsFlowDisconnect({ flowM3H: 168.4, specificEnergyKwhM3: 0.42 });
  assert.equal(ok.status, "OK");
  const missing = checkEnergyVsFlowDisconnect({ flowM3H: 168.4, specificEnergyKwhM3: null });
  assert.equal(missing.status, "CANNOT_ASSESS");
  assert.deepEqual(missing.cannotAssessBecause, ["electrical consumption / specific energy reading"]);
});

test("P4 reports missing operational context", () => {
  const f = assessOperationalContext([
    { item: "design capacity", present: true },
    { item: "energy readings", present: false },
  ]);
  assert.equal(f.status, "CANNOT_ASSESS");
  assert.deepEqual(f.cannotAssessBecause, ["energy readings"]);
  const ok = assessOperationalContext([{ item: "design capacity", present: true }]);
  assert.equal(ok.status, "OK");
});
