// ============================================================================
// Core 01 — Plausibility anomaly screening.
//
// Deterministic checks that surface data needing human verification.
// Labels are always "VERIFY" — never "FRAUD". Every threshold is traceable
// to a config source. Checks that lack required operational context return
// CANNOT_ASSESS rather than guessing.
// ============================================================================

import { PLANT_CAPACITY, PLAUSIBILITY_THRESHOLDS } from "./config.ts";
import type { PlausibilityFlag } from "./types.ts";

function flag(
  checkId: PlausibilityFlag["checkId"],
  status: PlausibilityFlag["status"],
  reason: string,
  evidenceRefs: string[],
  configSource: string,
  cannotAssessBecause?: string[],
): PlausibilityFlag {
  return {
    checkId,
    label: "VERIFY",
    status,
    reason,
    evidenceRefs,
    configSource,
    ...(cannotAssessBecause !== undefined ? { cannotAssessBecause } : {}),
  };
}

export interface ValueSeriesEntry {
  sensorTag: string;
  value: number;
  /** Reference to the original record (row id, bench id, register read). */
  ref: string;
}

/**
 * P1 — Repeated identical decimal readouts across a shift series
 * (suggests copy-pasted logbook entries without actual sampling).
 */
export function checkRepeatedIdenticalValues(series: ValueSeriesEntry[]): PlausibilityFlag {
  const minRepeats = PLAUSIBILITY_THRESHOLDS.repeatedIdenticalMinRepeats;
  const source = PLAUSIBILITY_THRESHOLDS.repeatedIdenticalSource;
  if (series.length === 0) {
    return flag(
      "P1_REPEATED_IDENTICAL_VALUES",
      "CANNOT_ASSESS",
      "No value series supplied.",
      [],
      source,
      ["No telemetry/logbook series was provided for screening"],
    );
  }
  const bySensor = new Map<string, ValueSeriesEntry[]>();
  for (const entry of series) {
    const list = bySensor.get(entry.sensorTag) ?? [];
    list.push(entry);
    bySensor.set(entry.sensorTag, list);
  }
  const flaggedRefs: string[] = [];
  const reasons: string[] = [];
  for (const [sensorTag, entries] of bySensor) {
    let runValue: number | null = null;
    let runRefs: string[] = [];
    for (const entry of entries) {
      if (entry.value === runValue) {
        runRefs.push(entry.ref);
      } else {
        if (runValue !== null && runRefs.length >= minRepeats) {
          flaggedRefs.push(...runRefs);
          reasons.push(`${sensorTag}: ${runRefs.length} identical readouts of ${runValue}`);
        }
        runValue = entry.value;
        runRefs = [entry.ref];
      }
    }
    if (runValue !== null && runRefs.length >= minRepeats) {
      flaggedRefs.push(...runRefs);
      reasons.push(`${sensorTag}: ${runRefs.length} identical readouts of ${runValue}`);
    }
  }
  if (flaggedRefs.length > 0) {
    return flag(
      "P1_REPEATED_IDENTICAL_VALUES",
      "FLAGGED",
      `Identical repeated readouts detected — verify that actual sampling occurred (${reasons.join("; ")}).`,
      flaggedRefs,
      source,
    );
  }
  return flag(
    "P1_REPEATED_IDENTICAL_VALUES",
    "OK",
    `No run of ${minRepeats}+ identical readouts on any sensor (${series.length} entries screened).`,
    [],
    source,
  );
}

/**
 * P2 — Flow above the plant's recorded hydraulic design capacity.
 * Capacity comes from the plant record, never a universal constant.
 */
export function checkFlowAboveDesignCapacity(
  flowM3H: number | null,
  capacity: { m3h: number; source: string } | null = { m3h: PLANT_CAPACITY.hydraulicDesignM3Hr, source: PLANT_CAPACITY.source },
): PlausibilityFlag {
  const source = capacity?.source ?? PLANT_CAPACITY.source;
  if (flowM3H === null || Number.isNaN(flowM3H)) {
    return flag(
      "P2_FLOW_ABOVE_DESIGN_CAPACITY",
      "CANNOT_ASSESS",
      "Flow reading unavailable.",
      [],
      source,
      ["No flow measurement was provided"],
    );
  }
  if (capacity === null) {
    return flag(
      "P2_FLOW_ABOVE_DESIGN_CAPACITY",
      "CANNOT_ASSESS",
      "Plant design capacity not configured.",
      [`${flowM3H} m³/h recorded`],
      source,
      ["designCapacityM3Day missing from the plant record"],
    );
  }
  if (flowM3H > capacity.m3h) {
    return flag(
      "P2_FLOW_ABOVE_DESIGN_CAPACITY",
      "FLAGGED",
      `Recorded flow ${flowM3H} m³/h exceeds the plant's design capacity ${capacity.m3h} m³/h.`,
      [`flow=${flowM3H} m³/h`, `design=${capacity.m3h} m³/h`],
      source,
    );
  }
  return flag(
    "P2_FLOW_ABOVE_DESIGN_CAPACITY",
    "OK",
    `Flow ${flowM3H} m³/h within design capacity ${capacity.m3h} m³/h.`,
    [],
    source,
  );
}

/**
 * P3 — Energy vs flow disconnect: flow recorded while specific energy is
 * near zero (pumps offline with flow still logged, or metering loss).
 */
export function checkEnergyVsFlowDisconnect(input: {
  flowM3H: number | null;
  specificEnergyKwhM3: number | null;
}): PlausibilityFlag {
  const floor = PLAUSIBILITY_THRESHOLDS.specificEnergyFloorKwhM3;
  const source = PLAUSIBILITY_THRESHOLDS.specificEnergyFloorSource;
  const missing: string[] = [];
  if (input.flowM3H === null) missing.push("influent flow reading");
  if (input.specificEnergyKwhM3 === null) missing.push("electrical consumption / specific energy reading");
  if (missing.length > 0) {
    return flag(
      "P3_ENERGY_VS_FLOW_DISCONNECT",
      "CANNOT_ASSESS",
      "Required operational context is missing.",
      [],
      source,
      missing,
    );
  }
  if (input.flowM3H! > 0 && input.specificEnergyKwhM3! < floor) {
    return flag(
      "P3_ENERGY_VS_FLOW_DISCONNECT",
      "FLAGGED",
      `Flow ${input.flowM3H} m³/h recorded but specific energy ${input.specificEnergyKwhM3} kWh/m³ is below the ${floor} kWh/m³ floor — verify pumps were actually running and wastewater was not bypassed.`,
      [`flow=${input.flowM3H} m³/h`, `specificEnergy=${input.specificEnergyKwhM3} kWh/m³`],
      source,
    );
  }
  return flag(
    "P3_ENERGY_VS_FLOW_DISCONNECT",
    "OK",
    `Flow ${input.flowM3H} m³/h with specific energy ${input.specificEnergyKwhM3} kWh/m³ (≥ floor ${floor}).`,
    [],
    source,
  );
}

/**
 * P4 — Cannot Assess: aggregates missing operational context that blocks
 * screening altogether.
 */
export function assessOperationalContext(required: Array<{ item: string; present: boolean }>): PlausibilityFlag {
  const missing = required.filter((r) => !r.present).map((r) => r.item);
  if (missing.length > 0) {
    return flag(
      "P4_CANNOT_ASSESS",
      "CANNOT_ASSESS",
      "Required operational context absent — plausibility screening cannot be completed.",
      [],
      "PLAUSIBILITY_THRESHOLDS / plant registry",
      missing,
    );
  }
  return flag(
    "P4_CANNOT_ASSESS",
    "OK",
    "All required operational context present for screening.",
    [],
    "PLAUSIBILITY_THRESHOLDS / plant registry",
  );
}
