# AQUAOPS — DATA QUALITY REPORT
**Scientific Instrumentation Artefacts, Measurement Boundary Constraints & Quality Flags**

---

## 1. Scope of Data Quality Investigation

This report evaluates measurement validity, potential sensor drift, probe calibration events, and structural instrumentation limitations identified within the official Mendeley dataset (DOI: 10.17632/t48gky2cn7.1). 

Rather than silently dropping anomalous rows or manufacturing synthetic values, AquaOps implements **transparent quality flagging**.

---

## 2. Identified Instrumentation Artefacts & Data Boundary Issues

### 2.1 Artefact 01 — Severe Temperature Coupling of Basin TDS Probes
- **Observation:** In all three treatment plants, recorded aeration tank TDS (`basin_tds_mg_l`) correlates almost perfectly with mixed liquor temperature (`mlt_c`):
  - **Biological Train:** Spearman $\rho = 0.999$, Pearson $r = 0.9990$
  - **CAS Train:** Spearman $\rho = 0.964$, Pearson $r = 0.9974$
  - **MBR-RO Train:** Spearman $\rho = 0.991$, Pearson $r = 0.9986$
- **Physical Disconnect:** Aeration basin TDS means ($2,331\text{ mg/L}$ in Biological, $3,582\text{ mg/L}$ in CAS, and $1,777\text{ mg/L}$ in MBR-RO) diverge sharply from effluent TDS ($1,666\text{ mg/L}$, $1,772\text{ mg/L}$, and $1,578\text{ mg/L}$) and influent TDS.
- **Root Cause Analysis:** Industrial submerged conductivity/TDS probes operating without proper automated temperature compensation (ATC) scale linearly at approximately $+2.0\%/^\circ\text{C}$ to $+2.5\%/^\circ\text{C}$. The probe readouts reflect seasonal temperature heating rather than actual fluctuations in dissolved mineral species.
- **Handling Protocol:** Flagged with `flag_basin_tds_temp_coupled = True`. **AquaOps comparability gate blocks regulatory compliance assessments or salt removal calculations using `basin_tds_mg_l`.**

### 2.2 Artefact 02 — MBR-RO Effluent TDS Sampling Boundary
- **Observation:** In the MBR-RO train, recorded `effluent_tds_mg_l` averages $1,578.4\text{ mg/L}$ (range $1,489 - 1,678\text{ mg/L}$), compared to influent TDS of $1,612.3\text{ mg/L}$.
- **Physical Reality:** A functioning Reverse Osmosis membrane rejects $>98.5\%$ of monovalent and divalent salts, yielding permeate TDS typically $<100 - 150\text{ mg/L}$.
- **Root Cause Analysis:** As confirmed in README Note 6, the laboratory sampling tap labeled "effluent" in this mill sampled prior to the RO stage, or collected an unmixed composite of RO reject (concentrate) and backwash streams.
- **Handling Protocol:** Flagged with `flag_mbr_ro_non_permeate_tds = True`. **The engine will not infer RO desalination efficacy from this column.**

### 2.3 Event 03 — In Situ Probe Replacement Epoch (Biological Plant)
- **Observation:** On **June 11, 2024**, the multi-parameter probe measuring temperature, pH, and dissolved oxygen in the Biological aeration basin was replaced. No instruments were replaced in CAS or MBR-RO.
- **Impact Analysis:** 
  - Post-June 2024 Biological DO measurements reflect a new sensor calibration baseline.
  - June 2024 monthly mean aggregates readings from both old and new probes.
- **Handling Protocol:** Flagged with `flag_probe_replacement_epoch = True` for all Biological records from June 2024 onward (`2024-06` to `2025-12`).

### 2.4 Boundary Constraint 04 — Whole-Plant vs Aeration Electricity Metering
- **Observation:** `electricity_kwh_whole_plant` tracks the primary electrical utility billing meter for the entire wastewater facility.
- **Engineering Limitation:** It encompasses primary screening, equalization pump stations, blowers, chemical dosing skids, sludge dewatering filter presses, clarifier drives, UV disinfection, and facility lighting.
- **Impact:** While specific electricity intensity ($\text{kWh/m}^3$) can be computed, changes in intensity cannot be exclusively attributed to aeration blower modulation.

### 2.5 Phenomenon 05 — Influent Temperature Inversion in Winter
- **Observation:** In winter months (Dec–Feb), influent temperature ($29.3 - 31.8^\circ\text{C}$) is substantially higher than aeration basin temperature ($19.2 - 22.5^\circ\text{C}$).
- **Explanation:** Knit-composite textile dye baths discharge hot liquor ($60 - 80^\circ\text{C}$). The influent is sampled upstream near hot equalization sumps, whereas the large open-surface aeration basins lose heat rapidly to the ambient winter air.

---

## 3. Data Preparation & Quality Flag Matrix

In `research/dataset-analysis/processed/`, all original columns are retained intact, and six diagnostic flags are joined:

```
[Raw Data] 
    │
    ├──> Standardized ISO Dates & Temporal Windows (period_start, period_end)
    ├──> Specific Electricity Intensity: kWh/m³ = electricity_kwh_whole_plant / inflow_m3_month
    ├──> Removal Efficiencies: COD Removal %, BOD Removal %
    ├──> Biodegradability Indices: Influent BOD/COD, Effluent BOD/COD
    │
    └──> Diagnostic Quality Flags:
           ├── flag_basin_tds_temp_coupled (True: Basin TDS is temperature-driven)
           ├── flag_mbr_ro_non_permeate_tds (True: MBR-RO effluent TDS ≠ Permeate)
           ├── flag_probe_replacement_epoch (True: Biological records post 11-Jun-2024)
           ├── flag_eid_closure (True: Months with mill production halt)
           ├── flag_sludge_bulking_risk (True: SVI > 150 mL/g)
           └── flag_low_do_stress (True: DO < 2.0 mg/L)
```

---

## 4. Multi-Plant Separation Policy

To prevent ecological fallacies and unscientific data pooling:
- Each plant is stored in its own dedicated, clean dataset (`ETP_Biological_processed.csv`, `ETP_CAS_processed.csv`, `ETP_MBR_RO_processed.csv`).
- Plant cross-comparisons are made only with normalized ratios ($\text{kWh/m}^3$, removal efficiency $\%$), noting that each configuration represents $N=1$ facility.
