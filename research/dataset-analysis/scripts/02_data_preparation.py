"""
02_data_preparation.py
AQUAOPS Phase 01: Standardized Data Preparation & Scientific Quality Flagging
"""

import os
import pandas as pd
import numpy as np

def run_data_preparation():
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    raw_dir = os.path.join(base_dir, "raw")
    proc_dir = os.path.join(base_dir, "processed")
    os.makedirs(proc_dir, exist_ok=True)

    csv_path = os.path.join(raw_dir, "ETP_monthly_dataset_2022_2025.csv")
    df = pd.read_csv(csv_path)

    # 1. Standardize date & timestamps
    # Source format is 'YYYY-MM', add ISO start and end timestamps for the monthly aggregation window
    df['date_iso'] = df['date']
    df['period_start'] = pd.to_datetime(df['date'] + '-01')
    df['period_end'] = df.apply(
        lambda r: pd.to_datetime(f"{r['date']}-{int(r['days_in_month']):02d}"), axis=1
    )

    # 2. Add Scientifically Derived Ratios & Metrics
    # A. Specific electricity consumption (whole plant)
    df['specific_electricity_kwh_m3'] = np.where(
        df['inflow_m3_month'] > 0,
        (df['electricity_kwh_whole_plant'] / df['inflow_m3_month']).round(3),
        np.nan
    )

    # B. Removal efficiencies (%)
    df['cod_removal_efficiency_pct'] = (
        (df['influent_cod_mg_l'] - df['effluent_cod_mg_l']) / df['influent_cod_mg_l'] * 100
    ).round(2)

    df['bod_removal_efficiency_pct'] = (
        (df['influent_bod_mg_l'] - df['effluent_bod_mg_l']) / df['influent_bod_mg_l'] * 100
    ).round(2)

    # C. Biodegradability index (BOD/COD)
    df['influent_bod_cod_ratio'] = (df['influent_bod_mg_l'] / df['influent_cod_mg_l']).round(3)
    df['effluent_bod_cod_ratio'] = (df['effluent_bod_mg_l'] / df['effluent_cod_mg_l']).round(3)

    # 3. Scientific Data Quality & Instrumentation Flags (Without deleting raw values)
    # Flag 1: Basin TDS is temperature-coupled artefact (r > 0.99 with MLT)
    df['flag_basin_tds_temp_coupled'] = True

    # Flag 2: MBR-RO Effluent TDS is not RO permeate (README Note 6)
    df['flag_mbr_ro_non_permeate_tds'] = df['plant'] == 'MBR-RO'

    # Flag 3: Biological probe replaced on 11 June 2024 (README Note 2)
    # Applies to Biological plant from 2024-07 onwards (June 2024 has transition)
    df['flag_probe_replacement_epoch'] = (
        (df['plant'] == 'Biological') & (df['period_start'] >= pd.to_datetime('2024-06-01'))
    )

    # Flag 4: Eid factory shutdown month
    df['flag_eid_closure'] = df['eid_closure_month'] == 1

    # Flag 5: High SVI Bulking Risk (SVI > 150 mL/g)
    df['flag_sludge_bulking_risk'] = df['basin_svi_ml_g'] > 150.0

    # Flag 6: Low DO Operating Stress (Basin DO < 2.0 mg/L)
    df['flag_low_do_stress'] = df['basin_do_mg_l'] < 2.0

    # Save Master Standardized Dataset
    std_path = os.path.join(proc_dir, "ETP_standardized_all_plants.csv")
    df.to_csv(std_path, index=False)
    print(f"Saved master standardized dataset to {std_path} ({len(df)} rows)")

    # Keep All Three Plants Separate During Analysis
    for plant_name, p_df in df.groupby('plant'):
        safe_name = plant_name.replace("-", "_")
        plant_csv = os.path.join(proc_dir, f"ETP_{safe_name}_processed.csv")
        p_df.to_csv(plant_csv, index=False)
        print(f"Saved plant dataset: {plant_csv} ({len(p_df)} rows)")

if __name__ == "__main__":
    run_data_preparation()
