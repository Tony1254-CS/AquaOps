"""
01_dataset_audit.py
AQUAOPS Phase 01: Real Dataset Audit Script
Official Mendeley Dataset: DOI 10.17632/t48gky2cn7.1
"""

import os
import json
import pandas as pd
import numpy as np

def run_dataset_audit():
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    raw_dir = os.path.join(base_dir, "raw")
    reports_dir = os.path.join(base_dir, "reports")
    os.makedirs(reports_dir, exist_ok=True)

    csv_path = os.path.join(raw_dir, "ETP_monthly_dataset_2022_2025.csv")
    dict_path = os.path.join(raw_dir, "Data_dictionary.csv")
    readme_path = os.path.join(raw_dir, "README.txt")

    print(f"Loading raw dataset from {csv_path}...")
    df = pd.read_csv(csv_path)
    dict_df = pd.read_csv(dict_path)

    print(f"Dataset Shape: {df.shape[0]} rows, {df.shape[1]} columns")

    # 1. Schema & Column verification
    raw_columns = list(df.columns)
    dict_variables = list(dict_df['variable'])
    schema_match = raw_columns == dict_variables

    # 2. Plant breakdown
    plants = df['plant'].unique().tolist()
    plant_counts = df['plant'].value_counts().to_dict()

    # 3. Dates and timeline
    dates_by_plant = {}
    for plant in plants:
        p_dates = df[df['plant'] == plant]['date'].tolist()
        dates_by_plant[plant] = {
            "count": len(p_dates),
            "start": min(p_dates),
            "end": max(p_dates),
            "expected_48_complete": len(p_dates) == 48 and min(p_dates) == "2022-01" and max(p_dates) == "2025-12"
        }

    # 4. Missing values
    missing_by_col = df.isnull().sum().to_dict()
    missing_by_plant = {}
    for plant in plants:
        p_df = df[df['plant'] == plant]
        missing_by_plant[plant] = p_df.isnull().sum().to_dict()

    # 5. Duplicates
    dup_rows = int(df.duplicated().sum())
    dup_plant_month = int(df.duplicated(subset=['plant', 'date']).sum())

    # 6. Physical & Scientific Plausibility Checks
    plausibility_flags = []

    # Negative values
    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    for col in numeric_cols:
        neg_count = int((df[col] < 0).sum())
        if neg_count > 0:
            plausibility_flags.append({
                "check": "negative_value",
                "column": col,
                "count": neg_count,
                "description": f"{neg_count} negative entries found in {col}"
            })

    # pH plausibility (0 - 14)
    for ph_col in ['basin_ph', 'influent_ph']:
        invalid_ph = int(((df[ph_col] < 0) | (df[ph_col] > 14)).sum())
        if invalid_ph > 0:
            plausibility_flags.append({
                "check": "invalid_ph",
                "column": ph_col,
                "count": invalid_ph,
                "description": f"pH outside 0-14 range in {ph_col}"
            })

    # Effluent vs Influent COD (Effluent > Influent indicates negative removal)
    cod_inversions = df[df['effluent_cod_mg_l'] > df['influent_cod_mg_l']]
    if len(cod_inversions) > 0:
        plausibility_flags.append({
            "check": "cod_effluent_exceeds_influent",
            "count": len(cod_inversions),
            "records": cod_inversions[['plant', 'date', 'influent_cod_mg_l', 'effluent_cod_mg_l']].to_dict(orient='records')
        })

    # Basin TDS vs MLT correlation check (README note 1 mentions r = 0.997 to 0.999)
    basin_tds_mlt_corr = {}
    for plant in plants:
        p_df = df[df['plant'] == plant]
        r = float(p_df['basin_tds_mg_l'].corr(p_df['mlt_c']))
        basin_tds_mlt_corr[plant] = round(r, 4)

    # Specific electricity intensity (kWh/m3)
    electricity_intensity = {}
    for plant in plants:
        p_df = df[df['plant'] == plant]
        intensities = p_df['electricity_kwh_whole_plant'] / p_df['inflow_m3_month']
        electricity_intensity[plant] = {
            "mean": round(float(intensities.mean()), 3),
            "median": round(float(intensities.median()), 3),
            "min": round(float(intensities.min()), 3),
            "max": round(float(intensities.max()), 3),
            "std": round(float(intensities.std()), 3)
        }

    # Summary statistics by plant
    stats_by_plant = {}
    for plant in plants:
        p_df = df[df['plant'] == plant]
        stats = {}
        for col in numeric_cols:
            stats[col] = {
                "mean": round(float(p_df[col].mean()), 2),
                "std": round(float(p_df[col].std()), 2),
                "min": round(float(p_df[col].min()), 2),
                "q25": round(float(p_df[col].quantile(0.25)), 2),
                "median": round(float(p_df[col].median()), 2),
                "q75": round(float(p_df[col].quantile(0.75)), 2),
                "max": round(float(p_df[col].max()), 2),
            }
        stats_by_plant[plant] = stats

    profile = {
        "dataset_name": "Monthly process and effluent data from three textile wastewater treatment plants in Bangladesh (CAS, biological and MBR-RO), 2022 to 2025",
        "doi": "10.17632/t48gky2cn7.1",
        "total_records": len(df),
        "total_columns": len(df.columns),
        "schema_match": schema_match,
        "plants": plant_counts,
        "timeline": dates_by_plant,
        "duplicates": {
            "total_duplicate_rows": dup_rows,
            "plant_month_duplicates": dup_plant_month
        },
        "missing_values": {
            "overall_by_column": missing_by_col,
            "by_plant": missing_by_plant
        },
        "plausibility_audit": {
            "flags": plausibility_flags,
            "basin_tds_mlt_correlation": basin_tds_mlt_corr,
            "electricity_intensity_kwh_per_m3": electricity_intensity
        },
        "summary_statistics_by_plant": stats_by_plant
    }

    # Save dataset_profile.json
    profile_path = os.path.join(reports_dir, "dataset_profile.json")
    with open(profile_path, "w") as f:
        json.dump(profile, f, indent=2)
    print(f"Saved dataset profile to {profile_path}")

    # Generate column_dictionary.csv with verified dtypes & sample ranges
    col_dict_rows = []
    for _, row in dict_df.iterrows():
        var = row['variable']
        desc = row['description']
        unit = row['unit']
        dtype = str(df[var].dtype)
        col_nulls = int(df[var].isnull().sum())
        if df[var].dtype in [np.float64, np.int64]:
            v_min = round(float(df[var].min()), 2)
            v_max = round(float(df[var].max()), 2)
            v_range = f"[{v_min}, {v_max}]"
        else:
            v_range = f"{df[var].nunique()} unique ({', '.join(map(str, df[var].unique()[:3]))})"

        col_dict_rows.append({
            "variable": var,
            "unit": unit,
            "data_type": dtype,
            "null_count": col_nulls,
            "observed_range": v_range,
            "description": desc
        })

    col_dict_df = pd.DataFrame(col_dict_rows)
    col_dict_path = os.path.join(reports_dir, "column_dictionary.csv")
    col_dict_df.to_csv(col_dict_path, index=False)
    print(f"Saved column dictionary to {col_dict_path}")

    print("\n--- AUDIT SUMMARY ---")
    print(f"Plants audited: {list(plant_counts.keys())}")
    print(f"Records per plant: {plant_counts}")
    print(f"Duplicates: {dup_rows}")
    print(f"Missing values count across entire table: {sum(missing_by_col.values())}")
    print(f"Basin TDS vs MLT correlations: {basin_tds_mlt_corr}")
    print(f"Plausibility flags count: {len(plausibility_flags)}")

if __name__ == "__main__":
    run_dataset_audit()
