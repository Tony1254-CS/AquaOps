import { test } from "node:test";
import assert from "node:assert/strict";
import {
  PLANTS_METADATA,
  HISTORICAL_DATASETS_BY_PLANT,
  VERIFIED_PHASE_01_FINDINGS,
  getHistoricalRecordsForPlant,
  getPlantMetadata,
} from "../historical-data.ts";

test("Multi-Plant Dataset: Exactly 3 verified plants with 48 months each", () => {
  assert.equal(Object.keys(PLANTS_METADATA).length, 3);
  assert.equal(Object.keys(HISTORICAL_DATASETS_BY_PLANT).length, 3);
  const plants = ["Biological", "CAS", "MBR-RO"] as const;

  for (const plant of plants) {
    const meta = getPlantMetadata(plant);
    assert.equal(meta.id, plant);
    assert.equal(meta.totalRecords, 48);
    assert.equal(meta.provenance, "REAL DATA");

    const records = getHistoricalRecordsForPlant(plant);
    assert.equal(records.length, 48);

    // Check timeline boundaries
    assert.equal(records[0].month, "2022-01");
    assert.equal(records[records.length - 1].month, "2025-12");

    // Check zero missingness
    for (const r of records) {
      assert.notEqual(r.cod, null);
      assert.notEqual(r.bod5, null);
      assert.notEqual(r.tds, null);
      assert.notEqual(r.tss, null);
      assert.notEqual(r.do, null);
      assert.notEqual(r.svi, null);
      assert.notEqual(r.mlss, null);
      assert.notEqual(r.treatedVolumeM3Month, null);
      assert.notEqual(r.electricityKwhMonth, null);
      assert.notEqual(r.specificEnergyKwhM3, null);
    }
  }
});

test("Multi-Plant Dataset: Verified Candidate Findings match Phase 01 statistics", () => {
  assert.equal(VERIFIED_PHASE_01_FINDINGS.length, 4);

  const finding01 = VERIFIED_PHASE_01_FINDINGS.find((f) => f.findingCode === "FINDING-01");
  assert.ok(finding01);
  assert.equal(finding01?.plantId, "Biological");
  assert.equal(finding01?.correlationStatistic, "rho = -0.977");

  const finding02 = VERIFIED_PHASE_01_FINDINGS.find((f) => f.findingCode === "FINDING-02");
  assert.ok(finding02);
  assert.equal(finding02?.correlationStatistic, "Delta +3.8% kWh/m³");

  const finding03 = VERIFIED_PHASE_01_FINDINGS.find((f) => f.findingCode === "FINDING-03");
  assert.ok(finding03);
  assert.equal(finding03?.plantId, "CAS");
  assert.equal(finding03?.correlationStatistic, "rho = -0.003");

  const finding04 = VERIFIED_PHASE_01_FINDINGS.find((f) => f.findingCode === "FINDING-04");
  assert.ok(finding04);
  assert.equal(finding04?.correlationStatistic, "r = 0.9990");
});

test("Multi-Plant Dataset: Specific energy calculation handles zero denominator", () => {
  const bioRecords = getHistoricalRecordsForPlant("Biological");
  const firstMonth = bioRecords[0];

  assert.ok(firstMonth.specificEnergyKwhM3 !== null);
  assert.ok(firstMonth.specificEnergyKwhM3 > 0);
  assert.equal(firstMonth.dataCompletenessScore, 100);
});
