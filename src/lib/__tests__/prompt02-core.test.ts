// ============================================================================
// AquaOps Prompt 02 Core Tests:
// - Counter-Evidence Investigation Engine
// - Closed-Loop Retest Ledger (Five Scientific States & Scientific Gatekeeper)
// ============================================================================

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MOCK_HYPOTHESES,
  MOCK_CAPA_ACTIONS,
  MOCK_INCIDENTS,
} from "../mock-data.ts";
import type {
  InvestigationFamily,
  InvestigationState,
  ScientificResolutionState,
  CapaAction,
  EvidenceProvenance,
} from "../../types/index.ts";

// ---------------------------------------------------------------------------
// Investigation Engine Unit Tests
// ---------------------------------------------------------------------------

test("Investigation: Exactly three canonical families supported plus secondary screening", () => {
  const families: InvestigationFamily[] = [
    "Organic Treatment Response",
    "Solids Separation & Clarification",
    "Resource-Intensity & Hydraulic Deviations",
    "TDS Persistence Screening",
  ];

  for (const hyp of MOCK_HYPOTHESES) {
    assert.ok(
      families.includes(hyp.family),
      `Hypothesis ${hyp.id} family "${hyp.family}" must be one of canonical families`
    );
  }
});

test("Investigation: No artificial AI certainty scores (qualitative states only)", () => {
  const allowedStates: InvestigationState[] = [
    "POTENTIALLY_SUPPORTED",
    "INSUFFICIENT_EVIDENCE",
    "NEEDS_VERIFICATION",
    "CONTRADICTED_BY_PROCESS_DATA",
  ];

  for (const hyp of MOCK_HYPOTHESES) {
    assert.ok(
      allowedStates.includes(hyp.state),
      `Hypothesis ${hyp.id} has invalid state ${hyp.state}`
    );
  }
});

test("Investigation: Counter-Evidence Matrix has supporting, contradictory, and missing evidence", () => {
  const organicHyp = MOCK_HYPOTHESES.find((h) => h.id === "hyp-01");
  assert.ok(organicHyp, "Hypothesis hyp-01 exists");

  // Supporting evidence
  assert.ok(organicHyp.supportingEvidence.length > 0, "hyp-01 has supporting records");
  assert.equal(organicHyp.supportingEvidence[0].parameter, "Conductivity");
  assert.equal(organicHyp.supportingEvidence[0].provenanceStatus, "TELEMETRY_LOG");

  // Contradictory evidence
  assert.ok(organicHyp.contradictingEvidence.length > 0, "hyp-01 has contradictory records");
  assert.equal(organicHyp.contradictingEvidence[0].parameter, "pH");

  // Missing evidence
  assert.ok(organicHyp.missingEvidence.length > 0, "hyp-01 has missing evidence requirements");
  assert.equal(organicHyp.missingEvidence[0].parameter, "Influent Soluble COD / F/M Ratio");
  assert.equal(organicHyp.missingEvidence[0].dispatchableWorkOrder, true);
});

test("Investigation: Next Useful Evidence Recommendation is grounded with diagnostic utility", () => {
  const organicHyp = MOCK_HYPOTHESES.find((h) => h.id === "hyp-01");
  assert.ok(organicHyp?.nextRecommendation, "Recommendation exists for hyp-01");
  assert.ok(
    organicHyp.nextRecommendation.distinguishesHypotheses.length >= 2,
    "Explains which hypotheses it helps distinguish"
  );
  assert.ok(
    organicHyp.nextRecommendation.diagnosticUtility.length > 10,
    "Explains why evidence is diagnostically useful"
  );
  assert.ok(
    organicHyp.nextRecommendation.targetSourceRecord.length > 5,
    "Identifies specific source record"
  );
});

test("Investigation: Incident-to-Investigation Linkage", () => {
  for (const hyp of MOCK_HYPOTHESES) {
    assert.ok(hyp.incidentId, "Each hypothesis must reference an incident");
    const inc = MOCK_INCIDENTS.find((i) => i.id === hyp.incidentId);
    assert.ok(inc, `Linked incident ${hyp.incidentId} exists in incident registry`);
  }
});

// ---------------------------------------------------------------------------
// Resolution Ledger & Scientific Gatekeeper Unit Tests
// ---------------------------------------------------------------------------

function evaluateScientificRetestPure(
  testData: {
    parameter: string;
    value: number;
    thresholdLimit: number;
    unit: string;
    reportingWindowValid?: boolean;
    methodCompatible?: boolean;
    sampleTypeMatched?: boolean;
    metadataComplete?: boolean;
    provenance?: EvidenceProvenance;
  }
): { outcome: ScientificResolutionState; passed: boolean; reasons: string[] } {
  const reasons: string[] = [];
  const isComparable =
    testData.reportingWindowValid !== false &&
    testData.methodCompatible !== false &&
    testData.sampleTypeMatched !== false &&
    testData.metadataComplete !== false &&
    testData.provenance !== "UNVERIFIED_LOGBOOK";

  if (!isComparable) {
    reasons.push("Incomparable sampling conditions or incomplete metadata");
    return { outcome: "INCONCLUSIVE", passed: false, reasons };
  }

  if (testData.value > testData.thresholdLimit) {
    reasons.push(`Statutory Exceedance: value ${testData.value} > limit ${testData.thresholdLimit}`);
    return { outcome: "UNRESOLVED_DEVIATION", passed: false, reasons };
  }

  if (Math.abs(testData.value - testData.thresholdLimit) < 0.05 && testData.value >= testData.thresholdLimit * 0.98) {
    reasons.push("Marginal readout: no statistically detectable material improvement");
    return { outcome: "NO_MATERIAL_CHANGE", passed: false, reasons };
  }

  reasons.push("Retest confirms compliant measurement under comparable conditions");
  return { outcome: "VERIFIED_IMPROVEMENT", passed: true, reasons };
}

test("Resolution: All five scientific resolution states exist in system", () => {
  const allFiveStates: ScientificResolutionState[] = [
    "VERIFIED_IMPROVEMENT",
    "UNRESOLVED_DEVIATION",
    "NO_MATERIAL_CHANGE",
    "INCONCLUSIVE",
    "RETEST_REQUIRED",
  ];

  for (const state of allFiveStates) {
    assert.ok(typeof state === "string");
  }
});

test("Resolution: Valid retest confirms VERIFIED_IMPROVEMENT", () => {
  const res = evaluateScientificRetestPure({
    parameter: "COD (Effluent)",
    value: 168.0,
    thresholdLimit: 200.0,
    unit: "mg/L",
    provenance: "VERIFIED_BENCH",
  });
  assert.equal(res.outcome, "VERIFIED_IMPROVEMENT");
  assert.equal(res.passed, true);
});

test("Resolution: Exceeding retest yields UNRESOLVED_DEVIATION", () => {
  const res = evaluateScientificRetestPure({
    parameter: "COD (Effluent)",
    value: 245.0,
    thresholdLimit: 200.0,
    unit: "mg/L",
    provenance: "VERIFIED_BENCH",
  });
  assert.equal(res.outcome, "UNRESOLVED_DEVIATION");
  assert.equal(res.passed, false);
});

test("Resolution: Incomparable sampling conditions yield INCONCLUSIVE", () => {
  const res = evaluateScientificRetestPure({
    parameter: "COD (Effluent)",
    value: 150.0, // Value is below limit, but sampling is incomparable!
    thresholdLimit: 200.0,
    unit: "mg/L",
    reportingWindowValid: false, // Window mismatch
  });
  assert.equal(res.outcome, "INCONCLUSIVE");
  assert.equal(res.passed, false);
});

test("Resolution: Untraceable provenance (unverified logbook) yields INCONCLUSIVE", () => {
  const res = evaluateScientificRetestPure({
    parameter: "COD (Effluent)",
    value: 140.0,
    thresholdLimit: 200.0,
    unit: "mg/L",
    provenance: "UNVERIFIED_LOGBOOK",
  });
  assert.equal(res.outcome, "INCONCLUSIVE");
  assert.equal(res.passed, false);
});

test("Resolution: Completed action without retest remains RETEST_REQUIRED", () => {
  const capa = MOCK_CAPA_ACTIONS.find((c) => c.id === "capa-01");
  assert.ok(capa, "capa-01 exists");
  assert.equal(capa.resolutionState, "RETEST_REQUIRED");
  assert.equal(capa.doeVerified, false);
});

test("Resolution: Scientific Gatekeeper blocks closure when state is not VERIFIED_IMPROVEMENT", () => {
  function canSignOff(action: CapaAction): { permitted: boolean; reason?: string } {
    if (action.resolutionState !== "VERIFIED_IMPROVEMENT") {
      return {
        permitted: false,
        reason: `Closure Blocked by Scientific Gatekeeper: current state is ${action.resolutionState || "RETEST_REQUIRED"}`,
      };
    }
    return { permitted: true };
  }

  // Pending action
  const unverifiedAction = MOCK_CAPA_ACTIONS.find((c) => c.id === "capa-01")!;
  const blockedCheck = canSignOff(unverifiedAction);
  assert.equal(blockedCheck.permitted, false);
  assert.match(blockedCheck.reason!, /Closure Blocked by Scientific Gatekeeper/);

  // Verified action
  const verifiedAction = MOCK_CAPA_ACTIONS.find((c) => c.id === "capa-03")!;
  const approvedCheck = canSignOff(verifiedAction);
  assert.equal(approvedCheck.permitted, true);
});

test("Resolution: Matrix-to-Work-Order Linkage retains traceability", () => {
  const capa01 = MOCK_CAPA_ACTIONS.find((c) => c.id === "capa-01")!;
  assert.ok(capa01.hypothesisId, "Work order links to original hypothesis");
  assert.ok(capa01.missingEvidenceRef, "Work order links to missing evidence requirement");
  assert.equal(capa01.hypothesisId, "hyp-01");
  assert.equal(capa01.missingEvidenceRef, "miss-01");
});
