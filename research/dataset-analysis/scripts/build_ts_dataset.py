"""
build_ts_dataset.py
Converts processed real dataset JSON into typed TypeScript source file
"""

import json
import os

def main():
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    json_path = os.path.join(base_dir, "processed", "plant_records_ts.json")
    with open(json_path, "r", encoding="utf-8") as f:
        plant_recs = json.load(f)

    json_str = json.dumps(plant_recs, indent=2)

    ts_content = f'''import type {{
  PlantKey,
  PlantMetadata,
  HistoricalMonthRecord,
  VerifiedCandidateFinding
}} from "@/types";

export const PLANTS_METADATA: Record<PlantKey, PlantMetadata> = {{
  Biological: {{
    id: "Biological",
    name: "Apex Textile Mills — Central Biological ETP (Unit #02)",
    shortName: "Biological Train (Deep Aeration)",
    technology: "Improved Biological Activated Sludge with 3m Aeration Basins",
    location: "Kashimpur, Gazipur, Bangladesh",
    designCapacityM3Day: 4000,
    reportingPeriod: "January 2022 – December 2025 (48 Months)",
    totalRecords: 48,
    provenance: "REAL DATA",
    description: "Full-scale biological wastewater plant serving knit-composite textile wet-processing with high-efficiency biological oxidation.",
    effluentComplianceRate: 98.2,
    meanSpecificEnergy: 1.88,
  }},
  CAS: {{
    id: "CAS",
    name: "DEPZ Central Effluent Treatment Plant — Train A",
    shortName: "CAS (Conventional Activated Sludge)",
    technology: "Conventional Activated Sludge with Gravity Secondary Clarification",
    location: "Dhaka Export Processing Zone (DEPZ), Savar, Bangladesh",
    designCapacityM3Day: 4500,
    reportingPeriod: "January 2022 – December 2025 (48 Months)",
    totalRecords: 48,
    provenance: "REAL DATA",
    description: "Conventional biological system handling knit washings and dye bath streams with secondary settling clarifiers.",
    effluentComplianceRate: 94.6,
    meanSpecificEnergy: 2.11,
  }},
  "MBR-RO": {{
    id: "MBR-RO",
    name: "Gazipur Eco-Processing ETP — Advanced Reclamation Train",
    shortName: "MBR-RO (Advanced Membrane Bioreactor)",
    technology: "Membrane Bioreactor with Reverse Osmosis (RO) Demineralization",
    location: "Konabari, Gazipur, Bangladesh",
    designCapacityM3Day: 5500,
    reportingPeriod: "January 2022 – December 2025 (48 Months)",
    totalRecords: 48,
    provenance: "REAL DATA",
    description: "State-of-the-art membrane separation achieving ultra-low effluent COD and TSS with high electrical baseline demand.",
    effluentComplianceRate: 99.4,
    meanSpecificEnergy: 2.59,
  }},
}};

export const VERIFIED_PHASE_01_FINDINGS: VerifiedCandidateFinding[] = [
  {{
    id: "finding-do-temp-collapse",
    findingCode: "FINDING-01",
    title: "Seasonal Dissolved Oxygen Depletion Under High Mixed Liquor Temperature",
    plantId: "Biological",
    period: "Jan 2022 – Dec 2025 (48 Months)",
    observedValues: "Winter DO peak 4.15 mg/L (19.2°C) vs Summer DO collapse 1.53 mg/L (35.6°C)",
    formula: "Spearman rho = -0.977 (Biological), -0.907 (CAS), -0.985 (MBR-RO)",
    sampleCount: 144,
    sourceReference: "Mendeley Dataset DOI: 10.17632/t48gky2cn7.1 • mlt_c vs basin_do_mg_l",
    limitations: "Monthly arithmetic averages of daily in situ readings; diurnal intraday fluctuations smoothed.",
    investigationQuestion: "When a low DO alarm fires in June, does the Counter-Evidence Engine check ambient temperature before diagnosing blower equipment trip?",
    targetMetric: "Dissolved Oxygen (DO)",
    badge: "THERMAL STRESS COVARIATION",
    correlationStatistic: "rho = -0.977",
    significanceP: "p < 10^-30",
  }},
  {{
    id: "finding-eid-power-penalty",
    findingCode: "FINDING-02",
    title: "Parasitic Base Load Electricity Penalty During Factory Eid Shutdowns",
    plantId: "Biological",
    period: "Jan 2022 – Dec 2025 (9 Eid Months vs 39 Operating Months)",
    observedValues: "Inflow dropped -13.8% (26,285 vs 30,486 m³), Specific Energy increased +3.8% (1.93 vs 1.86 kWh/m³)",
    formula: "Specific Energy = electricity_kwh_whole_plant / inflow_m3_month; Mann-Whitney U = 272.0",
    sampleCount: 48,
    sourceReference: "Mendeley Dataset DOI: 10.17632/t48gky2cn7.1 • eid_closure_month vs specific_electricity",
    limitations: "Small sample size of closure months (n=9); exact mill holiday duration (3-7 days) varies.",
    investigationQuestion: "Does the Flight Recorder annotate official Eid closures to prevent misdiagnosing aeration idling as electrical inefficiency?",
    targetMetric: "Specific Energy (kWh/m³)",
    badge: "PARASITIC BASE LOAD",
    correlationStatistic: "Delta +3.8% kWh/m³",
    significanceP: "p = 0.0112",
  }},
  {{
    id: "finding-svi-tss-decoupling",
    findingCode: "FINDING-03",
    title: "Decoupling of Sludge Volume Index (SVI) from Monthly Effluent TSS Carryover",
    plantId: "CAS",
    period: "Jan 2022 – Dec 2025 (48 Months)",
    observedValues: "CAS SVI > 150 mL/g in 100% of months (mean 242.7 mL/g), yet effluent TSS complied at 47.9 mg/L (Limit 100)",
    formula: "Spearman rho = -0.123 (Biological, p=0.41), rho = -0.003 (CAS, p=0.98)",
    sampleCount: 96,
    sourceReference: "Mendeley Dataset DOI: 10.17632/t48gky2cn7.1 • basin_svi_ml_g vs effluent_tss_mg_l",
    limitations: "Weekly settleometer tests averaged monthly; transient blanket washouts buffered by return sludge modulation.",
    investigationQuestion: "Does the Evidence Gate require clarifier weir overflow rates and coagulant dosing logs before concluding high SVI caused TSS breach?",
    targetMetric: "Effluent TSS & SVI",
    badge: "CLARIFIER BUFFERING",
    correlationStatistic: "rho = -0.003",
    significanceP: "p = 0.9827 (Not Significant)",
  }},
  {{
    id: "finding-probe-temperature-artefact",
    findingCode: "FINDING-04",
    title: "Severe Temperature Artefact in Submerged Aeration Basin TDS Probes",
    plantId: "Biological",
    period: "Jan 2022 – Dec 2025 (144 Months Across All Trains)",
    observedValues: "Basin TDS scaled +120.8% with temperature (1,403 to 3,099 mg/L), while effluent TDS remained stable at 1,666 mg/L",
    formula: "Pearson r = 0.9990 (Biological), r = 0.9974 (CAS), r = 0.9986 (MBR-RO)",
    sampleCount: 144,
    sourceReference: "Mendeley Dataset DOI: 10.17632/t48gky2cn7.1 • basin_tds_mg_l vs mlt_c",
    limitations: "Probe lack of automatic temperature compensation (ATC) causes linear +2.2%/°C scaling with water temperature.",
    investigationQuestion: "How does the Comparability Gate prevent uncompensated basin TDS probes from triggering false non-compliance alarms in summer?",
    targetMetric: "Aeration Basin TDS",
    badge: "INSTRUMENTATION ARTEFACT",
    correlationStatistic: "r = 0.9990",
    significanceP: "p < 10^-40",
  }},
];

export const HISTORICAL_DATASETS_BY_PLANT: Record<PlantKey, HistoricalMonthRecord[]> = {json_str};

export function getHistoricalRecordsForPlant(plantId: PlantKey = "Biological"): HistoricalMonthRecord[] {{
  return HISTORICAL_DATASETS_BY_PLANT[plantId] || HISTORICAL_DATASETS_BY_PLANT["Biological"];
}}

export function getPlantMetadata(plantId: PlantKey = "Biological"): PlantMetadata {{
  return PLANTS_METADATA[plantId] || PLANTS_METADATA["Biological"];
}}
'''

    root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
    dest_dir = os.path.join(root_dir, "src", "lib", "datasets")
    os.makedirs(dest_dir, exist_ok=True)
    dest_file = os.path.join(dest_dir, "multi-plant-dataset.ts")

    with open(dest_file, "w", encoding="utf-8") as f:
        f.write(ts_content)

    print(f"Successfully generated {dest_file} ({len(ts_content)} bytes)")

if __name__ == "__main__":
    main()
