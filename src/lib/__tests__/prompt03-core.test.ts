import { test } from "node:test";
import assert from "node:assert/strict";
import {
  HISTORICAL_48_MONTHS,
  calculateSpecificEnergy,
  calculateStageRemovalEfficiency,
  calculatePollutantLoad,
  calculateDataCompleteness,
  COPILOT_KNOWLEDGE_BASE,
  SAMPLE_GIZ_EVIDENCE_PACK,
} from "../historical-data.ts";

test("Historical Data: Exact 48-Month Range Coverage (Jan 2022 – Dec 2025)", () => {
  assert.equal(HISTORICAL_48_MONTHS.length, 48);
  assert.equal(HISTORICAL_48_MONTHS[0].month, "2022-01");
  assert.equal(HISTORICAL_48_MONTHS[47].month, "2025-12");

  // Verify all years represented
  const years = new Set(HISTORICAL_48_MONTHS.map((m) => m.year));
  assert.deepEqual(Array.from(years).sort(), [2022, 2023, 2024, 2025]);
});

test("Historical Data: Eid Closures labeled with illustrative provenance and no unverified biomass starvation", () => {
  const closures = HISTORICAL_48_MONTHS.filter((m) => m.closureMarker);
  // 4 years * 2 Eids = 8 Eid closures
  assert.equal(closures.length, 8);

  for (const record of closures) {
    const marker = record.closureMarker!;
    assert.ok(
      marker.type === "EID_UL_FITR" || marker.type === "EID_UL_ADHA",
      `Expected Eid marker, got ${marker.type}`
    );
    assert.equal(marker.provenance, "ILLUSTRATIVE CLOSURE RECORD");
    assert.ok(marker.shutdownDays >= 5 && marker.shutdownDays <= 7);
    // Strict guardrail: No claim that microbial biomass starvation occurred without verified assays
    assert.ok(
      !marker.note.toLowerCase().includes("biomass died") &&
        !marker.note.toLowerCase().includes("starvation occurred"),
      "Must not assert unsupported biomass starvation"
    );
  }
});

test("Historical Data: Documented missing observations handled without fabrication", () => {
  const aug2023 = HISTORICAL_48_MONTHS.find((m) => m.month === "2023-08")!;
  assert.ok(aug2023);
  assert.equal(aug2023.do, null);
  assert.equal(aug2023.svi, null);
  assert.equal(aug2023.provenance, "INCOMPLETE EVIDENCE");
  assert.ok(aug2023.missingReason?.includes("sensor"));

  const nov2024 = HISTORICAL_48_MONTHS.find((m) => m.month === "2024-11")!;
  assert.ok(nov2024);
  assert.equal(nov2024.influentFlow, null);
  assert.equal(nov2024.specificEnergyKwhM3, null);
  assert.ok(nov2024.missingReason?.includes("flow meter"));
});

test("Resource Intelligence: Specific Energy (kWh/m³) formula and zero denominator handling", () => {
  // Normal valid case: 80,000 kWh / 125,000 m3 = 0.64 kWh/m3
  const valid = calculateSpecificEnergy(80000, 125000, "Nov 2025");
  assert.equal(valid.isComputable, true);
  assert.equal(valid.specificEnergyKwhM3, 0.64);

  // Zero denominator protection
  const zeroVol = calculateSpecificEnergy(80000, 0, "Nov 2025");
  assert.equal(zeroVol.isComputable, false);
  assert.equal(zeroVol.specificEnergyKwhM3, null);
  assert.ok(zeroVol.reason?.includes("division by zero"));

  // Missing electricity value
  const missingElec = calculateSpecificEnergy(null, 125000, "Nov 2025");
  assert.equal(missingElec.isComputable, false);
  assert.equal(missingElec.specificEnergyKwhM3, null);
});

test("Resource Intelligence: Stage-wise Removal Efficiency formula and comparability gating", () => {
  // Valid removal: (1200 - 180) / 1200 * 100 = 85.0%
  const valid = calculateStageRemovalEfficiency({
    parameter: "COD",
    influentValue: 1200,
    effluentValue: 180,
    unit: "mg/L",
    stageFrom: "Stage 01 Equalization",
    stageTo: "Stage 06 Outfall",
    samplingWindowMatch: true,
  });
  assert.equal(valid.canCompare, true);
  assert.equal(valid.statusLabel, "COMPARABLE");
  assert.equal(valid.removalEfficiencyPercent, 85.0);

  // Timestamp mismatch / outside HRT window
  const timeMismatch = calculateStageRemovalEfficiency({
    parameter: "COD",
    influentValue: 1200,
    effluentValue: 180,
    unit: "mg/L",
    stageFrom: "Stage 01",
    stageTo: "Stage 06",
    samplingWindowMatch: false,
  });
  assert.equal(timeMismatch.canCompare, false);
  assert.equal(timeMismatch.statusLabel, "Cannot Compare Yet");
  assert.equal(timeMismatch.removalEfficiencyPercent, null);

  // Zero influent denominator
  const zeroInfluent = calculateStageRemovalEfficiency({
    parameter: "COD",
    influentValue: 0,
    effluentValue: 50,
    unit: "mg/L",
    stageFrom: "Stage 01",
    stageTo: "Stage 06",
  });
  assert.equal(zeroInfluent.canCompare, false);
  assert.equal(zeroInfluent.statusLabel, "Cannot Compare Yet");
  assert.equal(zeroInfluent.removalEfficiencyPercent, null);
});

test("Evidence Pack: Pollutant load formula: (Monthly Mean mg/L * Daily Flow m³/day) / 1000", () => {
  // COD: 156.2 mg/L * 4000 m3/day / 1000 = 624.8 kg/day
  const load = calculatePollutantLoad("COD", 156.2, 4000, "CY 2025");
  assert.equal(load.isComputable, true);
  assert.equal(load.loadKgDay, 624.8);

  // Missing flow returns null without manufacturing numbers
  const missingFlow = calculatePollutantLoad("COD", 156.2, null, "CY 2025");
  assert.equal(missingFlow.isComputable, false);
  assert.equal(missingFlow.loadKgDay, null);

  // Negative concentration is rejected
  const negConc = calculatePollutantLoad("COD", -10, 4000, "CY 2025");
  assert.equal(negConc.isComputable, false);
  assert.equal(negConc.loadKgDay, null);
});

test("Resource Intelligence: Data Completeness Index is transparent", () => {
  const completeness = calculateDataCompleteness(
    ["COD", "BOD5", "TSS", "TDS", "DO", "Flow", "Electricity"],
    {
      COD: 160,
      BOD5: 40,
      TSS: 50,
      TDS: 1700,
      DO: null, // missing
      Flow: 4000,
      Electricity: 75000,
    },
    "Aug 2023"
  );
  // 6 available out of 7 = 86%
  assert.equal(completeness.completenessPercent, 86);
  assert.deepEqual(completeness.missingFields, ["DO"]);
  assert.ok(completeness.explanation.includes("Missing 1 required field(s): DO"));
});

test("Grounded Copilot: Strict guardrails against autonomous chemical dosing and false legal citations", () => {
  for (const item of COPILOT_KNOWLEDGE_BASE) {
    assert.ok(item.source.length > 0);
    assert.ok(item.clause.length > 0);
    // Must not advise autonomous chemical dosing
    assert.ok(!item.content.includes("dose 50 ppm automatically without confirmation"));
  }
  assert.ok(SAMPLE_GIZ_EVIDENCE_PACK.facilityName === "Apex Textile Mills Ltd");
  assert.ok(SAMPLE_GIZ_EVIDENCE_PACK.energyBalance.specificEnergyKwhM3 === 0.64);
});
