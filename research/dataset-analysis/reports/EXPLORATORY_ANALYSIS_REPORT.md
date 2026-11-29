# AQUAOPS — EXPLORATORY ANALYSIS REPORT
**Empirical Investigation of Four Environmental Process Engineering Questions**

---

## 1. Introduction

This report presents a scientifically grounded exploratory analysis of the 48-month longitudinal operational dataset (Jan 2022 – Dec 2025; 144 records) across three textile wastewater treatment trains in Bangladesh:
1. **Biological:** Improved biological activated sludge plant with deep aeration ($3\text{ m}$).
2. **CAS:** Conventional Activated Sludge plant with gravity secondary clarification.
3. **MBR-RO:** Membrane Bioreactor followed by Reverse Osmosis.

All analyses use non-parametric (Spearman rank correlation, Mann-Whitney U test) and parametric methods, explicitly stating valid sample sizes and engineering boundaries.

---

## 2. Research Question A — Electricity Intensity vs Effluent Quality Indicators

### 2.1 Hypothesis
Higher whole-plant specific electricity consumption ($\text{kWh/m}^3$) is associated with improved biological aeration and oxidation, leading to lower final effluent COD, BOD₅, and TSS concentrations (negative correlation).

### 2.2 Variables & Valid Sample Size
- **Primary Predictor:** `specific_electricity_kwh_m3` ($\text{kWh/m}^3$) derived from `electricity_kwh_whole_plant` / `inflow_m3_month`.
- **Response Variables:** `effluent_cod_mg_l` ($\text{mg/L}$), `effluent_bod_mg_l` ($\text{mg/L}$), `effluent_tss_mg_l` ($\text{mg/L}$).
- **Sample Size:** $N = 48$ valid monthly observations per plant ($100\%$ complete, zero missing values).

### 2.3 Statistical Results & Descriptive Metrics

| Plant Train | Mean Specific Electricity (kWh/m³) | Median Specific Electricity (kWh/m³) | Effluent COD Spearman $\rho$ (p-value) | Effluent BOD₅ Spearman $\rho$ (p-value) | Effluent TSS Spearman $\rho$ (p-value) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Biological** | $1.878 \pm 0.068$ | $1.872$ (IQR: $0.087$) | **$+0.454$** ($p = 0.0012$) | **$+0.304$** ($p = 0.0358$) | $+0.116$ ($p = 0.4319$) |
| **CAS** | $2.109 \pm 0.082$ | $2.102$ (IQR: $0.127$) | **$+0.496$** ($p = 0.0003$) | **$+0.505$** ($p = 0.0003$) | $+0.074$ ($p = 0.6155$) |
| **MBR-RO** | $2.586 \pm 0.081$ | $2.592$ (IQR: $0.115$) | $+0.154$ ($p = 0.2974$) | $+0.019$ ($p = 0.8988$) | $+0.187$ ($p = 0.2032$) |

*Reference Visualization:* `figures/fig3_electricity_intensity_trends.png`

### 2.4 Findings & Engineering Interpretation
1. **The Hypothesis is Refuted:** Counter-intuitively, higher specific electricity intensity does *not* correlate with lower effluent COD/BOD. In both Biological ($\rho = +0.454$) and CAS ($\rho = +0.496$), electricity intensity is **positively correlated** with effluent COD.
2. **Causal Driver:** During the hot monsoon months, ambient temperatures climb to $34 - 36^\circ\text{C}$, biological kinetics shift, and operators run auxiliary blowers at maximum frequency to counteract dropping DO solubility. Despite maximum electrical aeration input, thermal stress limits organic degradation, resulting in co-occurring elevated electrical intensity and higher effluent COD.
3. **MBR-RO Invariance:** In MBR-RO, the correlation between energy intensity and effluent COD/BOD is statistically insignificant ($p > 0.29$). Constant hydraulic transmembrane pressure (TMP) suction pumps and RO high-pressure pumps create a dominant electrical baseline that masks biological load fluctuations.

---

## 3. Research Question B — Sludge Volume Index (SVI) vs Effluent TSS

### 3.1 Hypothesis
Elevated Sludge Volume Index ($\text{SVI} > 150\text{ mL/g}$), indicative of filamentous sludge bulking and poor settling, leads to solids carryover from secondary clarifiers, causing a direct increase in effluent Total Suspended Solids (TSS).

### 3.2 Variables & Valid Sample Size
- **Primary Predictor:** `basin_svi_ml_g` ($\text{mL/g}$, 30-minute cylinder settling test).
- **Secondary Moderator:** `basin_mlss_mg_l` ($\text{mg/L}$).
- **Response Variable:** `effluent_tss_mg_l` ($\text{mg/L}$).
- **Sample Size:** $N = 48$ valid monthly observations per plant.

### 3.3 Statistical Results & Descriptive Metrics

| Plant Train | Mean SVI (mL/g) | SVI Range [Min, Max] | Months with SVI > 150 mL/g | Mean Effluent TSS (mg/L) | Spearman $\rho$ (SVI vs TSS) | p-value |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Biological** | $130.65 \pm 34.38$ | $[70.89, 182.14]$ | 19 of 48 ($39.6\%$) | $30.88 \pm 4.97$ | **$-0.123$** | $p = 0.4065$ |
| **CAS** | $242.70 \pm 42.98$ | $[157.21, 313.72]$ | 48 of 48 ($100.0\%$) | $47.85 \pm 7.17$ | **$-0.003$** | $p = 0.9827$ |
| **MBR-RO** | $120.31 \pm 31.89$ | $[66.17, 169.27]$ | 10 of 48 ($20.8\%$) | $2.94 \pm 0.48$ | **$+0.182$** | $p = 0.2158$ |

*Reference Visualization:* `figures/fig2_svi_vs_effluent_tss_by_plant.png`

### 3.4 Findings & Engineering Interpretation
1. **Absence of Linear SVI-to-Effluent TSS Coupling:**
   - In **Biological** ($\rho = -0.123, p = 0.41$) and **CAS** ($\rho = -0.003, p = 0.98$), monthly SVI does not correlate with effluent TSS.
   - When SVI exceeds the canonical bulking threshold ($150\text{ mL/g}$) in the Biological train, effluent TSS averages $29.79\text{ mg/L}$, compared to $31.59\text{ mg/L}$ when SVI is normal.
2. **Why Clarifiers Buffer SVI:** Plant operators counter high SVI during summer by adjusting RAS (return sludge) pumping rates, altering sludge wasting (WAS), or dosing coagulant aids prior to clarifiers. Consequently, high basin SVI represents a *process hazard*, but does not directly dictate monthly composite effluent TSS.
3. **CAS Chronic SVI Elevation:** The CAS plant operates in perpetual bulking ($100\%$ of months have $\text{SVI} > 150\text{ mL/g}$; mean $242.7\text{ mL/g}$), which explains its higher baseline effluent TSS ($47.85\text{ mg/L}$ vs $30.88\text{ mg/L}$ in Biological).
4. **MBR Physical Barrier:** In MBR-RO, effluent TSS averages an ultra-clean $2.94\text{ mg/L}$ (range $2.0 - 4.0\text{ mg/L}$) regardless of whether basin SVI is $66\text{ mL/g}$ or $169\text{ mL/g}$, demonstrating that microfiltration/ultrafiltration membranes provide absolute physical solids separation.

---

## 4. Research Question C — Eid-Closure vs Non-Closure Monthly Patterns

### 4.1 Hypothesis
Textile factory shutdown during official Eid holidays (typically 3 to 7 consecutive days of mill closure) significantly reduces monthly hydraulic inflow, causing a drop in total electricity consumption and an increase in specific energy consumption ($\text{kWh/m}^3$) due to constant parasitic base loads.

### 4.2 Variables & Valid Sample Size
- **Grouping Variable:** `eid_closure_month` ($1 = \text{Eid Month } [N=9], 0 = \text{Regular Month } [N=39]$).
- **Compared Parameters:** `inflow_m3_month`, `electricity_kwh_whole_plant`, `specific_electricity_kwh_m3`, `effluent_cod_mg_l`, `basin_do_mg_l`.
- **Sample Size:** $N = 48$ ($9$ Eid months, $39$ non-Eid months per plant).

### 4.3 Statistical Results & Mann-Whitney U Testing

| Parameter & Plant | Regular Months Mean (n=39) | Eid Months Mean (n=9) | Percent Difference | Mann-Whitney U | p-value (Two-sided) | Statistically Significant (α=0.05)? |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Inflow — Biological** | $30,486\text{ m}^3$ | $26,285\text{ m}^3$ | **$-13.78\%$** | $46.0$ | **$p = 0.0007$** | **YES** |
| **Inflow — CAS** | $33,073\text{ m}^3$ | $28,458\text{ m}^3$ | **$-13.96\%$** | $48.0$ | **$p = 0.0008$** | **YES** |
| **Inflow — MBR-RO** | $42,926\text{ m}^3$ | $37,295\text{ m}^3$ | **$-13.12\%$** | $53.0$ | **$p = 0.0013$** | **YES** |
| **Electricity — Biological** | $56,808\text{ kWh}$ | $50,628\text{ kWh}$ | **$-10.88\%$** | $59.0$ | **$p = 0.0022$** | **YES** |
| **Electricity — CAS** | $69,178\text{ kWh}$ | $61,932\text{ kWh}$ | **$-10.48\%$** | $58.0$ | **$p = 0.0020$** | **YES** |
| **Electricity — MBR-RO** | $110,399\text{ kWh}$ | $98,419\text{ kWh}$ | **$-10.85\%$** | $63.0$ | **$p = 0.0031$** | **YES** |
| **Specific Energy — Biological** | $1.86\text{ kWh/m}^3$ | $1.93\text{ kWh/m}^3$ | **$+3.77\%$** | $272.0$ | **$p = 0.0112$** | **YES** |
| **Specific Energy — CAS** | $2.09\text{ kWh/m}^3$ | $2.18\text{ kWh/m}^3$ | **$+4.23\%$** | $283.0$ | **$p = 0.0047$** | **YES** |
| **Specific Energy — MBR-RO** | $2.57\text{ kWh/m}^3$ | $2.65\text{ kWh/m}^3$ | **$+2.85\%$** | $270.0$ | **$p = 0.0130$** | **YES** |
| **Effluent COD — Biological** | $107.26\text{ mg/L}$ | $108.22\text{ mg/L}$ | $+0.90\%$ | $200.5$ | $p = 0.5168$ | NO |
| **Effluent COD — CAS** | $153.51\text{ mg/L}$ | $165.00\text{ mg/L}$ | **$+7.48\%$** | $274.0$ | **$p = 0.0096$** | **YES** |
| **Effluent COD — MBR-RO** | $56.46\text{ mg/L}$ | $59.22\text{ mg/L}$ | $+4.89\%$ | $209.0$ | $p = 0.3827$ | NO |

*Reference Visualization:* `figures/fig4_eid_closure_comparison.png`

### 4.4 Findings & Engineering Interpretation
1. **Hydraulic Contraction:** Monthly influent flow drops by $-13.1\%$ to $-14.0\%$ ($p < 0.001$) during Eid closure months across all three mills, perfectly reflecting the missing $3 - 5$ days of production washing and dyeing.
2. **Parasitic Power Penalty:** Whole-plant electricity consumption drops by only $-10.5\%$ to $-10.9\%$, because biological aeration, return pumps, and auxiliary equipment must remain running to prevent biomass septic collapse. As a direct mathematical consequence, **specific energy consumption ($\text{kWh/m}^3$) increases by $+2.8\%$ to $+4.2\%$** during Eid months ($p < 0.02$).
3. **Seasonal Confounding Factor:** Note that all nine Eid holiday periods in 2022–2025 occurred between late March and mid-July (spring/monsoon). Consequently, basin DO is significantly lower during Eid months (by $-14.5\%$ to $-30.5\%$), not because of factory closure, but because Eid coincidentally falls during Bangladesh's hottest months.

---

## 5. Research Question D — Influent & Effluent COD/BOD Trends & Seasonal Dynamics

### 5.1 Hypothesis
Influent organic loadings exhibit moderate variability driven by production schedules, while biological removal efficiency and dissolved oxygen levels are primarily governed by seasonal mixed liquor temperature (`mlt_c`) dynamics.

### 5.2 Variables & Valid Sample Size
- **Variables:** `mlt_c` (°C), `basin_do_mg_l` (mg/L), `influent_cod_mg_l` (mg/L), `effluent_cod_mg_l` (mg/L), `cod_removal_efficiency_pct` (%).
- **Sample Size:** $N = 48$ valid monthly observations per plant.

### 5.3 Statistical Results & Removal Dynamics

| Metric | Biological Train | CAS Train | MBR-RO Train |
| :--- | :--- | :--- | :--- |
| **Influent COD Mean (mg/L)** | $771.96 \pm 30.23$ | $834.04 \pm 34.06$ | $745.77 \pm 28.36$ |
| **Effluent COD Mean (mg/L)** | $107.44 \pm 9.62$ | $155.67 \pm 12.24$ | $56.98 \pm 7.38$ |
| **COD Removal Efficiency (%)** | **$86.09 \pm 1.15\%$** | **$81.34 \pm 1.25\%$** | **$92.36 \pm 0.90\%$** |
| **Influent BOD₅ Mean (mg/L)** | $295.27 \pm 13.68$ | $319.56 \pm 14.21$ | $279.23 \pm 10.31$ |
| **Effluent BOD₅ Mean (mg/L)** | $18.65 \pm 2.27$ | $25.29 \pm 2.78$ | $9.04 \pm 1.52$ |
| **BOD₅ Removal Efficiency (%)** | **$93.69 \pm 0.73\%$** | **$92.09 \pm 0.77\%$** | **$96.76 \pm 0.52\%$** |
| **MLT vs Basin DO Correlation** | **$\rho = -0.977$** ($p < 0.0001$) | **$\rho = -0.907$** ($p < 0.0001$) | **$\rho = -0.985$** ($p < 0.0001$) |
| **MLT vs SVI Correlation** | **$\rho = +0.993$** ($p < 0.0001$) | **$\rho = +0.964$** ($p < 0.0001$) | **$\rho = +0.991$** ($p < 0.0001$) |

*Reference Visualization:* `figures/fig1_cod_bod_trends_by_plant.png`

### 5.4 Findings & Engineering Interpretation
1. **Extreme Thermal Coupling of Basin DO:**
   - In all three plants, mixed liquor temperature has a nearly perfect inverse relationship with dissolved oxygen ($\rho = -0.907$ to $-0.985, p < 0.0001$).
   - In winter ($19 - 22^\circ\text{C}$), DO ranges between $3.5\text{ mg/L}$ and $4.8\text{ mg/L}$.
   - In summer ($34 - 36^\circ\text{C}$), DO plummets to $0.48 - 1.85\text{ mg/L}$. The fundamental physical cause is Henry's Law: higher water temperature lowers oxygen saturation concentration, while concurrently accelerating bacterial respiration rates.
2. **Regulatory Compliance (ECR 2023 Schedule 12):**
   - **ECR 2023 COD Limit ($200\text{ mg/L}$):** All three plants maintain monthly mean effluent COD below the $200\text{ mg/L}$ ceiling across all 48 months (Biological peak: $137\text{ mg/L}$; CAS peak: $184\text{ mg/L}$; MBR-RO peak: $75\text{ mg/L}$).
   - **ECR 2023 BOD₅ Limit ($50\text{ mg/L}$):** All three plants comply with the $50\text{ mg/L}$ standard in 100% of months (maximum observed effluent BOD₅: $24\text{ mg/L}$ in Biological, $31\text{ mg/L}$ in CAS, $13\text{ mg/L}$ in MBR-RO).
