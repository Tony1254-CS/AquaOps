# AQUAOPS — LIMITATIONS AND SCIENTIFIC ASSUMPTIONS
**Methodological Boundaries, Quality Assurance Principles & Guardrails**

---

## 1. Quality Assurance Guardrails & Ethics

In accordance with the AquaOps scientific methodology and Aethermind 2026 competition principles:
1. **Zero Data Fabrication:** No numerical observation, finding, or correlation is manufactured. All values stem directly from the verified Mendeley dataset (DOI: 10.17632/t48gky2cn7.1).
2. **Transparent Missingness:** The dataset contains 144 verified continuous monthly records without missing cells. Where real-world plant phenomena (such as uncompensated probes or non-permeate taps) exist, they are preserved and flagged rather than deleted.
3. **No Unwarranted Extrapolations:** We do not claim predictive machine-learning performance, chemical cost savings, or sludge generation reductions without measured empirical inputs.

---

## 2. Fundamental Analytical Assumptions

### Assumption 01 — Aggregation Resolution (Monthly Means vs Grab Samples)
- **Data Reality:** The dataset records monthly averages. For example:
  - In situ readings (temperature, pH, DO) represent the arithmetic mean of daily spot readings.
  - MLSS and SVI represent the arithmetic mean of weekly laboratory tests.
  - Inflow and electricity represent monthly cumulative meter readings.
  - Influent and effluent COD/BOD/TSS represent monthly composite laboratory testing.
- **Scientific Guardrail:** **Monthly averages must NEVER be treated as instantaneous paired grab samples.** High-frequency hydraulic surges (e.g. an acidic dye-bath dump at 2 AM) or instantaneous equipment trips (e.g. blower trip lasting 2 hours) are smoothed by monthly averaging.

### Assumption 02 — Technology vs Plant Confounding ($N=1$ per Configuration)
- **Data Reality:** The dataset provides three textile ETPs: one Conventional Activated Sludge (CAS), one improved Biological train, and one MBR-RO plant.
- **Scientific Guardrail:** **We strictly do NOT infer universal technology superiority from this dataset.** As explicitly stated in README Note 7:
  > *"Each treatment configuration is represented by one plant, so plant and technology cannot be separated, and monthly values from one plant are not independent replicates."*
  Variations in performance reflect site-specific differences in hydraulic residence time (HRT), clarifier depth, textile dye types, operator competence, and mill production schedules, alongside the biological process configuration.

### Assumption 03 — Electricity Meter Boundary
- **Data Reality:** `electricity_kwh_whole_plant` reflects the billing meter of the entire wastewater facility.
- **Scientific Guardrail:** **Do NOT claim that specific energy variations reflect biological aeration efficiency alone.** Auxiliary loads (sludge filter presses, lighting, raw intake pumps, transfer pumps) contribute to the whole-plant total.

### Assumption 04 — Absence of Chemical Dosing and Sludge Mass Records
- **Data Reality:** The dataset does not record daily chemical coagulant/flocculant consumption (e.g. polyaluminum chloride [PAC], polymer, lime, sulfuric acid) or dry sludge cake mass generated.
- **Scientific Guardrail:** **AquaOps does NOT fabricate chemical optimization savings, chemical cost reduction percentages, or sludge disposal volume claims.** Such metrics require chemical delivery invoices, dosing pump stroke telemetry, and weighbridge receipts.

---

## 3. Known Instrumentation Limitations in the Raw Dataset

| Variable / Parameter | Documented Limitation | Scientific Implication |
| :--- | :--- | :--- |
| `basin_tds_mg_l` | Uncompensated probe reading ($r \approx 0.998$ with temperature). | Cannot be used for salt balance, TDS compliance, or RO recovery calculations. |
| `effluent_tds_mg_l` (MBR-RO) | Samples before RO stage or mixed with reject. | Does not represent RO permeate purity ($<100\text{ mg/L}$). |
| `influent_temp_c` | Sampling point within the factory not recorded. | Reflects hot effluent near dye house before equalization cooling. |
| `basin_do_mg_l` (Biological) | Probe replaced on June 11, 2024. | Baseline calibration shift between pre-June 2024 and post-June 2024. |

---

## 4. Summary of Methodological Boundaries

- **Sample Size:** $N = 48$ consecutive monthly observations per plant ($144$ total).
- **Correlation Metric:** Non-parametric Spearman rank correlation ($\rho$) is prioritized because environmental parameters exhibit non-linear physical saturation and threshold behavior.
- **Hypothesis Testing:** Two-sided Mann-Whitney U test with exact p-values is used for two-sample comparisons (Eid closure months vs normal months).
- **Engineering Application:** Findings serve as deterministic rule baselines in the AquaOps Comparability Gate and Counter-Evidence Investigation Engine.
