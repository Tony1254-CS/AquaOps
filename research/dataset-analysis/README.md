# AQUAOPS — REAL DATASET AUDIT & EXPLORATORY ANALYSIS PIPELINE
**Phase 01: Reproducible Exploratory Analysis of Bangladesh Textile ETP Dataset**

---

## 1. Project Directory Structure

```
research/dataset-analysis/
├── raw/                                    # Official raw Mendeley dataset files (SHA-256 verified)
│   ├── Data_dictionary.csv
│   ├── ETP_monthly_dataset_2022_2025.csv
│   ├── README.txt
│   └── Monthly_process_and_effluent_data_three_textile_ETPs_2022_2025.zip
├── processed/                              # Standardized datasets with quality flags
│   ├── ETP_standardized_all_plants.csv     # Master standardized dataset (144 rows × 35 cols)
│   ├── ETP_Biological_processed.csv        # Biological train dataset (48 months)
│   ├── ETP_CAS_processed.csv               # Conventional Activated Sludge dataset (48 months)
│   └── ETP_MBR_RO_processed.csv            # MBR-RO train dataset (48 months)
├── scripts/                                # Reproducible automated Python analysis pipeline
│   ├── 01_dataset_audit.py                 # Schema, null, duplicate, and plausibility audit
│   ├── 02_data_preparation.py             # Date standardization and quality flagging
│   ├── 03_exploratory_analysis.py          # 4 research questions, statistics, and chart generation
│   └── generate_notebook.py                # Generates executable Jupyter notebook
├── notebooks/                              # Interactive computational notebooks
│   └── exploratory_data_analysis.ipynb     # Reproducible step-by-step analysis notebook
├── reports/                                # Formal scientific reports & artifacts
│   ├── DATASET_AUDIT_REPORT.md             # Dataset audit & schema verification
│   ├── DATA_QUALITY_REPORT.md              # Instrumentation artefacts & quality flags
│   ├── EXPLORATORY_ANALYSIS_REPORT.md      # Detailed findings for 4 research questions
│   ├── CANDIDATE_FINDINGS.md               # Empirically verified findings with formulas
│   ├── LIMITATIONS_AND_ASSUMPTIONS.md      # QA guardrails, assumptions, and boundary conditions
│   ├── dataset_profile.json                # Structured dataset audit profile
│   ├── column_dictionary.csv               # Verified schema & observed numeric ranges
│   ├── exploratory_results.json            # Machine-readable statistical test outputs
│   └── figures/                            # Publication-quality vector/PNG charts
│       ├── fig1_cod_bod_trends_by_plant.png
│       ├── fig2_svi_vs_effluent_tss_by_plant.png
│       ├── fig3_electricity_intensity_trends.png
│       └── fig4_eid_closure_comparison.png
└── README.md                               # Pipeline overview and reproduction manual
```

---

## 2. Dataset Provenance & Citation

- **Title:** Monthly process and effluent data from three textile wastewater treatment plants in Bangladesh (CAS, biological and MBR-RO), 2022 to 2025
- **DOI:** [10.17632/t48gky2cn7.1](https://doi.org/10.17632/t48gky2cn7.1)
- **Authors:** Kazy Mohammad Iqbal Hossain & Syed Hafizur Rahman
- **Institutions:** Bangladesh University of Professionals & Jahangirnagar University
- **Licence:** Creative Commons Attribution 4.0 International (CC BY 4.0)

---

## 3. How to Reproduce the Entire Analysis Pipeline

All analyses can be reproduced from the project root using standard Python (version 3.10+):

### Step 1: Install Dependencies
```bash
pip install pandas numpy scipy matplotlib tabulate
```

### Step 2: Run Dataset Audit & Schema Profiling
```bash
python research/dataset-analysis/scripts/01_dataset_audit.py
```
*Outputs: `reports/dataset_profile.json`, `reports/column_dictionary.csv`*

### Step 3: Run Data Preparation & Quality Flagging
```bash
python research/dataset-analysis/scripts/02_data_preparation.py
```
*Outputs: `processed/ETP_standardized_all_plants.csv` and plant-specific CSV files.*

### Step 4: Run Statistical Modeling & Generate Figures
```bash
python research/dataset-analysis/scripts/03_exploratory_analysis.py
```
*Outputs: `reports/exploratory_results.json` and all figures in `reports/figures/`.*

### Step 5: (Optional) Generate and Run Jupyter Notebook
```bash
python research/dataset-analysis/scripts/generate_notebook.py
jupyter notebook research/dataset-analysis/notebooks/exploratory_data_analysis.ipynb
```

---

## 4. Key Scientific Insights at a Glance

1. **Extreme Thermal Coupling of Aeration DO:** Mixed liquor temperature (`mlt_c`) has a near-perfect negative correlation with basin DO ($\rho = -0.907$ to $-0.985, p < 10^{-18}$). Summer monsoon temperatures of $34–37^\circ\text{C}$ collapse basin DO to $0.48–1.85\text{ mg/L}$ across all three plants, driving operator blower overdrive.
2. **Parasitic Energy Penalty During Eid Shutdowns:** During the 9 factory closure months, monthly influent flow contracts by $-13.1\%$ to $-14.0\%$ ($p < 0.001$), but continuous base electrical aeration idling causes specific energy intensity ($\text{kWh/m}^3$) to increase by $+2.8\%$ to $+4.2\%$ ($p < 0.02$).
3. **Decoupling of SVI from Effluent TSS:** Monthly SVI does *not* correlate with effluent TSS carryover ($\rho = -0.123$ in Biological, $\rho = -0.003$ in CAS), because clarifier hydraulic retention and operator return sludge management buffer settleability swings.
4. **Severe Probe Temperature Coupling:** Aeration basin TDS probe readings correlate at $r > 0.997$ with mixed liquor temperature, representing an uncompensated conductivity probe artefact rather than true dissolved salt shifts.
