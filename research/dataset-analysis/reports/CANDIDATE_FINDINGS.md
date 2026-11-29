# AQUAOPS — CANDIDATE FINDINGS REPORT
**Empirically Supported Numerical Findings for Process Engineering & Product Integration**

---

## Candidate Finding 01 — Seasonal Dissolved Oxygen Collapse Under High Mixed Liquor Temperature

- **Plant Identifier:** Biological Train (Improved Biological ETP), CAS Train, and MBR-RO Train
- **Observation Period:** January 2022 to December 2025 (48 consecutive months)
- **Source Columns:** `mlt_c` (°C), `basin_do_mg_l` (mg/L), `plant`
- **Valid Sample Count:** $N = 48$ per plant ($144$ total observations)
- **Actual Observed Values:**
  - **Biological Train:** Winter MLT minimum of $19.19^\circ\text{C}$ coincided with DO maximum of $4.15\text{ mg/L}$ (Jan 2022). Summer MLT peak of $35.63^\circ\text{C}$ dropped basin DO to $1.53\text{ mg/L}$ (Jun 2022).
  - **CAS Train:** Summer MLT peak of $36.72^\circ\text{C}$ collapsed basin DO to $0.48\text{ mg/L}$ (Jun 2022), recovering to $2.28\text{ mg/L}$ at $20.12^\circ\text{C}$ (Jan 2022).
  - **MBR-RO Train:** DO ranged from $4.78\text{ mg/L}$ at $18.81^\circ\text{C}$ down to $2.88\text{ mg/L}$ at $35.12^\circ\text{C}$.
- **Formula / Statistical Metric:**
  $$\rho = \text{Spearman Rank Correlation}(MLT, Basin\_DO)$$
  - Biological: $\rho = -0.977$ ($p = 1.2 \times 10^{-32}$)
  - CAS: $\rho = -0.907$ ($p = 3.4 \times 10^{-19}$)
  - MBR-RO: $\rho = -0.985$ ($p = 2.1 \times 10^{-37}$)
- **Relevant Chart:** `reports/figures/fig1_cod_bod_trends_by_plant.png`
- **Limitations:** Data represent monthly averages of daily in situ readings. Sub-daily diurnal swings (e.g. 3 AM vs 2 PM) cannot be inferred from monthly means.
- **Practical Investigation Question for AquaOps:**
  *“When an aeration basin triggers a low-DO alarm in June, does the Counter-Evidence Engine evaluate ambient mixed-liquor temperature elevation as a primary physical contributor before flagging mechanical blower failure?”*

---

## Candidate Finding 02 — Parasitic Energy Penalty During Factory Eid Shutdowns

- **Plant Identifier:** All three plants (Biological, CAS, MBR-RO)
- **Observation Period:** January 2022 to December 2025 (9 Eid closure months vs 39 normal operating months)
- **Source Columns:** `eid_closure_month`, `inflow_m3_month`, `electricity_kwh_whole_plant`, `specific_electricity_kwh_m3`
- **Valid Sample Count:** $N_{eid} = 9$, $N_{normal} = 39$ per plant ($48$ total)
- **Actual Observed Values:**
  - **Biological:** Mean inflow drops from $30,486\text{ m}^3$ to $26,285\text{ m}^3$ ($-13.78\%, p = 0.0007$). Monthly electricity drops from $56,808\text{ kWh}$ to $50,628\text{ kWh}$ ($-10.88\%, p = 0.0022$). Specific energy **increases** from $1.86\text{ kWh/m}^3$ to $1.93\text{ kWh/m}^3$ ($+3.77\%, p = 0.0112$).
  - **CAS:** Mean inflow drops from $33,073\text{ m}^3$ to $28,458\text{ m}^3$ ($-13.96\%, p = 0.0008$). Specific energy **increases** from $2.09\text{ kWh/m}^3$ to $2.18\text{ kWh/m}^3$ ($+4.23\%, p = 0.0047$).
  - **MBR-RO:** Mean inflow drops from $42,926\text{ m}^3$ to $37,295\text{ m}^3$ ($-13.12\%, p = 0.0013$). Specific energy **increases** from $2.57\text{ kWh/m}^3$ to $2.65\text{ kWh/m}^3$ ($+2.85\%, p = 0.0130$).
- **Formula / Statistical Metric:**
  $$\text{Specific Electricity} = \frac{\text{electricity\_kwh\_whole\_plant}}{\text{inflow\_m3\_month}}$$
  $$\text{Mann-Whitney } U \text{ test on } (\text{Specific Energy}_{Eid} \text{ vs } \text{Specific Energy}_{Normal})$$
- **Relevant Chart:** `reports/figures/fig4_eid_closure_comparison.png`
- **Limitations:** Sample size of Eid months is small ($N=9$). Exact duration of mill closure (3 vs 7 days) is not recorded on a daily resolution in this dataset.
- **Practical Investigation Question for AquaOps:**
  *“When specific energy ($\text{kWh/m}^3$) spikes during May or June, does the Flight Recorder annotate official Eid shutdown periods to prevent misdiagnosing baseline biological aeration idling as energy inefficiency?”*

---

## Candidate Finding 03 — Decoupling of Monthly SVI from Effluent TSS Carryover

- **Plant Identifier:** Biological Train and CAS Train
- **Observation Period:** January 2022 to December 2025 ($N = 48$ months per plant)
- **Source Columns:** `basin_svi_ml_g`, `effluent_tss_mg_l`, `basin_mlss_mg_l`
- **Valid Sample Count:** $N = 48$ per plant
- **Actual Observed Values:**
  - **Biological Train:** SVI ranges widely from $70.89\text{ mL/g}$ to $182.14\text{ mL/g}$ (mean $130.65\text{ mL/g}$). Effluent TSS remains constrained between $23.0\text{ mg/L}$ and $37.0\text{ mg/L}$ (mean $30.88\text{ mg/L}$). In the 19 months where $\text{SVI} > 150\text{ mL/g}$ (bulking condition), mean effluent TSS was $29.79\text{ mg/L}$ vs $31.59\text{ mg/L}$ in normal SVI months.
  - **CAS Train:** SVI exceeds $150\text{ mL/g}$ in **100% of months** (mean $242.70\text{ mL/g}$; max $313.72\text{ mL/g}$), yet monthly effluent TSS stays between $36.0\text{ mg/L}$ and $62.0\text{ mg/L}$ (mean $47.85\text{ mg/L}$).
- **Formula / Statistical Metric:**
  $$\rho = \text{Spearman Rank Correlation}(SVI, Effluent\_TSS)$$
  - Biological: $\rho = -0.123$ ($p = 0.4065$, statistically insignificant)
  - CAS: $\rho = -0.003$ ($p = 0.9827$, statistically insignificant)
- **Relevant Chart:** `reports/figures/fig2_svi_vs_effluent_tss_by_plant.png`
- **Limitations:** Weekly settleometer tests are averaged monthly. Transient sludge blanket overflows that occur during single high-flow storm events or dye-bath dumps are smoothed out in monthly composite lab data.
- **Practical Investigation Question for AquaOps:**
  *“When a high SVI reading (> 150 mL/g) is reported, does the Evidence Gate require clarifier weir overflow rates and coagulation aid logs before accepting a hypothesis that high SVI caused an effluent TSS breach?”*

---

## Candidate Finding 04 — Severe Temperature Artefact in Submerged TDS Probes

- **Plant Identifier:** All three plants (Biological, CAS, MBR-RO)
- **Observation Period:** January 2022 to December 2025 ($N = 144$ records)
- **Source Columns:** `mlt_c` (°C), `basin_tds_mg_l` (mg/L), `effluent_tds_mg_l` (mg/L)
- **Valid Sample Count:** $N = 48$ per plant ($144$ total observations)
- **Actual Observed Values:**
  - In Biological, `basin_tds_mg_l` swings from $1,403.56\text{ mg/L}$ at $19.19^\circ\text{C}$ to $3,099.24\text{ mg/L}$ at $35.63^\circ\text{C}$ ($+120.8\%$ increase). Meanwhile, actual effluent TDS remains essentially stable ($1,532 - 1,815\text{ mg/L}$, mean $1,666\text{ mg/L}$).
  - In CAS, `basin_tds_mg_l` swings from $2,143.12\text{ mg/L}$ to $4,680.95\text{ mg/L}$ ($+118.4\%$), while effluent TDS is $1,612 - 1,902\text{ mg/L}$.
- **Formula / Statistical Metric:**
  $$r = \text{Pearson Correlation}(MLT, Basin\_TDS)$$
  - Biological: $r = 0.9990$ ($p < 10^{-40}$)
  - CAS: $r = 0.9974$ ($p < 10^{-38}$)
  - MBR-RO: $r = 0.9986$ ($p < 10^{-39}$)
- **Relevant Chart:** `reports/figures/fig3_electricity_intensity_trends.png`
- **Limitations:** The physical probe brand and temperature-compensation coefficient setting are not specified in the records.
- **Practical Investigation Question for AquaOps:**
  *“How does the Comparability Gate prevent an uncompensated basin TDS probe from generating false TDS compliance alarms during hot summer months?”*
