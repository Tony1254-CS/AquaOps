"""
03_exploratory_analysis.py
AQUAOPS Phase 01: Statistical & Exploratory Analysis Pipeline
Addresses the Four Canonical Research Questions:
  A. Electricity Intensity vs Effluent Quality
  B. SVI vs Effluent TSS
  C. Eid Closure Impact Analysis
  D. Influent vs Effluent COD/BOD & Seasonal Dynamics
"""

import os
import json
import pandas as pd
import numpy as np
import scipy.stats as stats
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

def run_exploratory_analysis():
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    proc_dir = os.path.join(base_dir, "processed")
    reports_dir = os.path.join(base_dir, "reports")
    fig_dir = os.path.join(reports_dir, "figures")
    os.makedirs(fig_dir, exist_ok=True)

    df_path = os.path.join(proc_dir, "ETP_standardized_all_plants.csv")
    df = pd.read_csv(df_path)
    df['date_dt'] = pd.to_datetime(df['period_start'])

    plants = ['Biological', 'CAS', 'MBR-RO']
    results = {}

    # Set Matplotlib PureFlow styling
    plt.rcParams.update({
        'font.sans-serif': 'Arial, DejaVu Sans, sans-serif',
        'font.size': 9,
        'axes.labelsize': 10,
        'axes.titlesize': 11,
        'xtick.labelsize': 8.5,
        'ytick.labelsize': 8.5,
        'legend.fontsize': 8.5,
        'figure.titlesize': 13,
        'axes.grid': True,
        'grid.alpha': 0.35,
        'grid.color': '#B9DED3',
        'axes.edgecolor': '#B9DED3',
        'axes.facecolor': '#FFFFFF',
        'figure.facecolor': '#FFFFFF'
    })

    # =========================================================================
    # QUESTION A: Electricity Intensity vs Effluent Indicators
    # =========================================================================
    print("Analyzing Question A: Electricity Intensity vs Effluent Indicators...")
    q_a = {}
    for plant in plants:
        p_df = df[df['plant'] == plant]
        n = len(p_df)

        elec_int = p_df['specific_electricity_kwh_m3']
        eff_cod = p_df['effluent_cod_mg_l']
        eff_bod = p_df['effluent_bod_mg_l']
        eff_tss = p_df['effluent_tss_mg_l']

        # Spearman & Pearson correlations
        spear_cod = stats.spearmanr(elec_int, eff_cod)
        pear_cod = stats.pearsonr(elec_int, eff_cod)

        spear_bod = stats.spearmanr(elec_int, eff_bod)
        pear_bod = stats.pearsonr(elec_int, eff_bod)

        spear_tss = stats.spearmanr(elec_int, eff_tss)
        pear_tss = stats.pearsonr(elec_int, eff_tss)

        q_a[plant] = {
            "n": n,
            "specific_electricity_kwh_m3": {
                "mean": round(float(elec_int.mean()), 3),
                "std": round(float(elec_int.std()), 3),
                "median": round(float(elec_int.median()), 3),
                "iqr": round(float(elec_int.quantile(0.75) - elec_int.quantile(0.25)), 3)
            },
            "correlations": {
                "effluent_cod": {
                    "spearman_rho": round(float(spear_cod.statistic), 3),
                    "spearman_p": round(float(spear_cod.pvalue), 4),
                    "pearson_r": round(float(pear_cod.statistic), 3),
                    "pearson_p": round(float(pear_cod.pvalue), 4)
                },
                "effluent_bod": {
                    "spearman_rho": round(float(spear_bod.statistic), 3),
                    "spearman_p": round(float(spear_bod.pvalue), 4),
                    "pearson_r": round(float(pear_bod.statistic), 3),
                    "pearson_p": round(float(pear_bod.pvalue), 4)
                },
                "effluent_tss": {
                    "spearman_rho": round(float(spear_tss.statistic), 3),
                    "spearman_p": round(float(spear_tss.pvalue), 4),
                    "pearson_r": round(float(pear_tss.statistic), 3),
                    "pearson_p": round(float(pear_tss.pvalue), 4)
                }
            }
        }
    results["question_a_electricity"] = q_a

    # Figure 3: Electricity Intensity Trends & Scatter vs Effluent COD
    fig, axes = plt.subplots(2, 3, figsize=(15, 8), constrained_layout=True)
    fig.suptitle("Question A: Whole-Plant Specific Electricity Intensity (kWh/m³) & Effluent Quality", fontsize=13, fontweight='bold', color='#174F49')

    colors = {'Biological': '#0F766E', 'CAS': '#B45309', 'MBR-RO': '#2563EB'}

    for idx, plant in enumerate(plants):
        p_df = df[df['plant'] == plant]
        ax_top = axes[0, idx]
        ax_bot = axes[1, idx]

        # Top row: Timeline
        ax_top.plot(p_df['date_dt'], p_df['specific_electricity_kwh_m3'], marker='o', markersize=4, color=colors[plant], label=f'{plant} Intensity')
        ax_top.set_title(f"{plant} (Mean: {q_a[plant]['specific_electricity_kwh_m3']['mean']} kWh/m³)", fontweight='semibold')
        ax_top.set_ylabel("kWh/m³")
        ax_top.tick_params(axis='x', rotation=30)

        # Bottom row: Scatter vs Effluent COD
        rho = q_a[plant]['correlations']['effluent_cod']['spearman_rho']
        pval = q_a[plant]['correlations']['effluent_cod']['spearman_p']
        ax_bot.scatter(p_df['specific_electricity_kwh_m3'], p_df['effluent_cod_mg_l'], color=colors[plant], alpha=0.8, edgecolor='#263B38')
        # Trend line
        m, b = np.polyfit(p_df['specific_electricity_kwh_m3'], p_df['effluent_cod_mg_l'], 1)
        x_vals = np.linspace(p_df['specific_electricity_kwh_m3'].min(), p_df['specific_electricity_kwh_m3'].max(), 50)
        ax_bot.plot(x_vals, m * x_vals + b, linestyle='--', color='#D45F5F', alpha=0.7)

        ax_bot.set_title(f"vs Effluent COD (ρ={rho}, p={pval})", fontsize=10)
        ax_bot.set_xlabel("Specific Energy (kWh/m³)")
        ax_bot.set_ylabel("Effluent COD (mg/L)")

    fig_path_a = os.path.join(fig_dir, "fig3_electricity_intensity_trends.png")
    fig.savefig(fig_path_a, dpi=300)
    plt.close(fig)
    print(f"Saved {fig_path_a}")

    # =========================================================================
    # QUESTION B: SVI versus Effluent TSS
    # =========================================================================
    print("Analyzing Question B: SVI versus Effluent TSS...")
    q_b = {}
    for plant in plants:
        p_df = df[df['plant'] == plant]
        n = len(p_df)

        svi = p_df['basin_svi_ml_g']
        tss = p_df['effluent_tss_mg_l']
        mlss = p_df['basin_mlss_mg_l']

        spear_tss = stats.spearmanr(svi, tss)
        pear_tss = stats.pearsonr(svi, tss)

        # High SVI subset (>150 mL/g)
        high_svi_df = p_df[p_df['basin_svi_ml_g'] > 150]
        normal_svi_df = p_df[p_df['basin_svi_ml_g'] <= 150]

        q_b[plant] = {
            "n": n,
            "svi_stats": {
                "mean": round(float(svi.mean()), 2),
                "std": round(float(svi.std()), 2),
                "min": round(float(svi.min()), 2),
                "median": round(float(svi.median()), 2),
                "max": round(float(svi.max()), 2),
                "high_svi_months_count": int(len(high_svi_df))
            },
            "effluent_tss_stats": {
                "mean": round(float(tss.mean()), 2),
                "std": round(float(tss.std()), 2),
                "min": round(float(tss.min()), 2),
                "median": round(float(tss.median()), 2),
                "max": round(float(tss.max()), 2)
            },
            "correlation_svi_vs_tss": {
                "spearman_rho": round(float(spear_tss.statistic), 3),
                "spearman_p": round(float(spear_tss.pvalue), 4),
                "pearson_r": round(float(pear_tss.statistic), 3),
                "pearson_p": round(float(pear_tss.pvalue), 4)
            },
            "tss_mean_when_svi_high": round(float(high_svi_df['effluent_tss_mg_l'].mean()), 2) if len(high_svi_df) > 0 else None,
            "tss_mean_when_svi_normal": round(float(normal_svi_df['effluent_tss_mg_l'].mean()), 2)
        }
    results["question_b_svi_tss"] = q_b

    # Figure 2: SVI vs Effluent TSS (Scatter and Clarification Performance)
    fig, axes = plt.subplots(1, 3, figsize=(15, 4.5), constrained_layout=True)
    fig.suptitle("Question B: Sludge Volume Index (SVI) vs Effluent Total Suspended Solids (TSS)", fontsize=13, fontweight='bold', color='#174F49')

    for idx, plant in enumerate(plants):
        p_df = df[df['plant'] == plant]
        ax = axes[idx]
        rho = q_b[plant]['correlation_svi_vs_tss']['spearman_rho']
        pval = q_b[plant]['correlation_svi_vs_tss']['spearman_p']

        sc = ax.scatter(p_df['basin_svi_ml_g'], p_df['effluent_tss_mg_l'], c=p_df['basin_mlss_mg_l'], cmap='viridis', s=45, edgecolor='#263B38', alpha=0.85)
        # SVI 150 bulking threshold line
        ax.axvline(150, color='#D45F5F', linestyle='--', linewidth=1.2, label='Bulking Threshold (150 mL/g)')

        # Fit line
        m, b = np.polyfit(p_df['basin_svi_ml_g'], p_df['effluent_tss_mg_l'], 1)
        x_vals = np.linspace(p_df['basin_svi_ml_g'].min(), p_df['basin_svi_ml_g'].max(), 50)
        ax.plot(x_vals, m * x_vals + b, color='#174F49', linestyle=':', label='Linear Fit')

        ax.set_title(f"{plant} (ρ={rho}, p={pval})", fontweight='semibold')
        ax.set_xlabel("Basin SVI (mL/g)")
        ax.set_ylabel("Effluent TSS (mg/L)")
        ax.legend(loc='upper left', framealpha=0.8)
        cbar = fig.colorbar(sc, ax=ax, orientation='horizontal', pad=0.18, shrink=0.8)
        cbar.set_label("MLSS (mg/L)", fontsize=8)

    fig_path_b = os.path.join(fig_dir, "fig2_svi_vs_effluent_tss_by_plant.png")
    fig.savefig(fig_path_b, dpi=300)
    plt.close(fig)
    print(f"Saved {fig_path_b}")

    # =========================================================================
    # QUESTION C: Eid Closure vs Non-Closure Patterns
    # =========================================================================
    print("Analyzing Question C: Eid-Closure vs Non-Closure Patterns...")
    q_c = {}
    for plant in plants:
        p_df = df[df['plant'] == plant]
        eid_df = p_df[p_df['eid_closure_month'] == 1]
        noneid_df = p_df[p_df['eid_closure_month'] == 0]

        # Compare Inflow, Electricity, Specific Energy, Effluent COD
        def compare_series(col_name):
            e_vals = eid_df[col_name]
            ne_vals = noneid_df[col_name]
            u_stat, u_p = stats.mannwhitneyu(e_vals, ne_vals, alternative='two-sided')
            t_stat, t_p = stats.ttest_ind(e_vals, ne_vals, equal_var=False)

            pct_diff = ((e_vals.mean() - ne_vals.mean()) / ne_vals.mean()) * 100
            return {
                "eid_mean": round(float(e_vals.mean()), 2),
                "eid_median": round(float(e_vals.median()), 2),
                "eid_std": round(float(e_vals.std()), 2),
                "noneid_mean": round(float(ne_vals.mean()), 2),
                "noneid_median": round(float(ne_vals.median()), 2),
                "noneid_std": round(float(ne_vals.std()), 2),
                "percent_difference": round(float(pct_diff), 2),
                "mann_whitney_u": round(float(u_stat), 2),
                "mann_whitney_p": round(float(u_p), 4),
                "welch_t_p": round(float(t_p), 4),
                "statistically_significant_05": bool(u_p < 0.05)
            }

        q_c[plant] = {
            "eid_months_n": len(eid_df),
            "noneid_months_n": len(noneid_df),
            "inflow_m3_month": compare_series('inflow_m3_month'),
            "electricity_kwh_whole_plant": compare_series('electricity_kwh_whole_plant'),
            "specific_electricity_kwh_m3": compare_series('specific_electricity_kwh_m3'),
            "effluent_cod_mg_l": compare_series('effluent_cod_mg_l'),
            "basin_do_mg_l": compare_series('basin_do_mg_l')
        }
    results["question_c_eid_closure"] = q_c

    # Figure 4: Eid Closure Impact Analysis (Boxplots)
    fig, axes = plt.subplots(2, 3, figsize=(15, 8), constrained_layout=True)
    fig.suptitle("Question C: Factory Eid Closure (n=9) vs Regular Operating Months (n=39)", fontsize=13, fontweight='bold', color='#174F49')

    for idx, plant in enumerate(plants):
        p_df = df[df['plant'] == plant]
        ax_top = axes[0, idx]
        ax_bot = axes[1, idx]

        # Top: Monthly Inflow comparison
        inflow_data = [p_df[p_df['eid_closure_month'] == 0]['inflow_m3_month'], p_df[p_df['eid_closure_month'] == 1]['inflow_m3_month']]
        b1 = ax_top.boxplot(inflow_data, tick_labels=['Normal (39)', 'Eid Months (9)'], patch_artist=True)
        b1['boxes'][0].set_facecolor('#EAF2EF')
        b1['boxes'][1].set_facecolor('#F6E2B3')
        p_inf = q_c[plant]['inflow_m3_month']['mann_whitney_p']
        diff_inf = q_c[plant]['inflow_m3_month']['percent_difference']
        ax_top.set_title(f"{plant} Inflow (Δ {diff_inf}%, p={p_inf})", fontweight='semibold')
        ax_top.set_ylabel("Inflow (m³/month)")

        # Bottom: Specific Electricity comparison
        elec_data = [p_df[p_df['eid_closure_month'] == 0]['specific_electricity_kwh_m3'], p_df[p_df['eid_closure_month'] == 1]['specific_electricity_kwh_m3']]
        b2 = ax_bot.boxplot(elec_data, tick_labels=['Normal (39)', 'Eid Months (9)'], patch_artist=True)
        b2['boxes'][0].set_facecolor('#EAF2EF')
        b2['boxes'][1].set_facecolor('#F5C2C2')
        p_elec = q_c[plant]['specific_electricity_kwh_m3']['mann_whitney_p']
        diff_elec = q_c[plant]['specific_electricity_kwh_m3']['percent_difference']
        ax_bot.set_title(f"Specific Energy (Δ {diff_elec}%, p={p_elec})", fontweight='semibold')
        ax_bot.set_ylabel("Specific Energy (kWh/m³)")

    fig_path_c = os.path.join(fig_dir, "fig4_eid_closure_comparison.png")
    fig.savefig(fig_path_c, dpi=300)
    plt.close(fig)
    print(f"Saved {fig_path_c}")

    # =========================================================================
    # QUESTION D: Influent & Effluent COD/BOD Trends & Seasonal Covariation
    # =========================================================================
    print("Analyzing Question D: Influent and Effluent COD/BOD Trends...")
    q_d = {}
    for plant in plants:
        p_df = df[df['plant'] == plant]
        n = len(p_df)

        inf_cod = p_df['influent_cod_mg_l']
        eff_cod = p_df['effluent_cod_mg_l']
        inf_bod = p_df['influent_bod_mg_l']
        eff_bod = p_df['effluent_bod_mg_l']
        cod_rem = p_df['cod_removal_efficiency_pct']
        bod_rem = p_df['bod_removal_efficiency_pct']
        mlt = p_df['mlt_c']
        do = p_df['basin_do_mg_l']

        # Temperature correlation with DO, SVI, MLSS, Effluent COD
        r_mlt_do = stats.spearmanr(mlt, do)
        r_mlt_svi = stats.spearmanr(mlt, p_df['basin_svi_ml_g'])
        r_mlt_eff_cod = stats.spearmanr(mlt, eff_cod)
        r_mlt_eff_bod = stats.spearmanr(mlt, eff_bod)

        q_d[plant] = {
            "n": n,
            "cod_summary": {
                "influent_mean": round(float(inf_cod.mean()), 2),
                "influent_median": round(float(inf_cod.median()), 2),
                "influent_std": round(float(inf_cod.std()), 2),
                "effluent_mean": round(float(eff_cod.mean()), 2),
                "effluent_median": round(float(eff_cod.median()), 2),
                "effluent_std": round(float(eff_cod.std()), 2),
                "removal_efficiency_mean_pct": round(float(cod_rem.mean()), 2),
                "removal_efficiency_median_pct": round(float(cod_rem.median()), 2)
            },
            "bod_summary": {
                "influent_mean": round(float(inf_bod.mean()), 2),
                "influent_median": round(float(inf_bod.median()), 2),
                "influent_std": round(float(inf_bod.std()), 2),
                "effluent_mean": round(float(eff_bod.mean()), 2),
                "effluent_median": round(float(eff_bod.median()), 2),
                "effluent_std": round(float(eff_bod.std()), 2),
                "removal_efficiency_mean_pct": round(float(bod_rem.mean()), 2),
                "removal_efficiency_median_pct": round(float(bod_rem.median()), 2)
            },
            "temperature_covariation_spearman": {
                "mlt_vs_basin_do": {
                    "rho": round(float(r_mlt_do.statistic), 3),
                    "p": round(float(r_mlt_do.pvalue), 4)
                },
                "mlt_vs_basin_svi": {
                    "rho": round(float(r_mlt_svi.statistic), 3),
                    "p": round(float(r_mlt_svi.pvalue), 4)
                },
                "mlt_vs_effluent_cod": {
                    "rho": round(float(r_mlt_eff_cod.statistic), 3),
                    "p": round(float(r_mlt_eff_cod.pvalue), 4)
                },
                "mlt_vs_effluent_bod": {
                    "rho": round(float(r_mlt_eff_bod.statistic), 3),
                    "p": round(float(r_mlt_eff_bod.pvalue), 4)
                }
            }
        }
    results["question_d_cod_bod"] = q_d

    # Figure 1: 48-Month Influent & Effluent COD/BOD Trends by Plant
    fig, axes = plt.subplots(3, 2, figsize=(15, 11), constrained_layout=True)
    fig.suptitle("Question D: 48-Month Influent & Effluent COD and BOD₅ Longitudinal Dynamics (2022–2025)", fontsize=13, fontweight='bold', color='#174F49')

    for idx, plant in enumerate(plants):
        p_df = df[df['plant'] == plant]
        ax_cod = axes[idx, 0]
        ax_bod = axes[idx, 1]

        # COD Subplot
        ax_cod.plot(p_df['date_dt'], p_df['influent_cod_mg_l'], color='#71847E', linestyle='--', linewidth=1.2, label='Influent COD')
        ax_cod.plot(p_df['date_dt'], p_df['effluent_cod_mg_l'], color=colors[plant], linewidth=1.8, marker='o', markersize=3.5, label='Effluent COD')
        ax_cod.axhline(200.0, color='#D45F5F', linestyle=':', linewidth=1.2, label='ECR 2023 Discharge Limit (200 mg/L)')
        ax_cod.set_title(f"{plant} — Chemical Oxygen Demand (Mean Removal: {q_d[plant]['cod_summary']['removal_efficiency_mean_pct']}%)", fontweight='semibold')
        ax_cod.set_ylabel("COD (mg/L)")
        ax_cod.legend(loc='upper right', framealpha=0.85, fontsize=8)
        ax_cod.tick_params(axis='x', rotation=25)

        # BOD Subplot
        ax_bod.plot(p_df['date_dt'], p_df['influent_bod_mg_l'], color='#71847E', linestyle='--', linewidth=1.2, label='Influent BOD₅')
        ax_bod.plot(p_df['date_dt'], p_df['effluent_bod_mg_l'], color=colors[plant], linewidth=1.8, marker='s', markersize=3.5, label='Effluent BOD₅')
        ax_bod.axhline(50.0, color='#D45F5F', linestyle=':', linewidth=1.2, label='ECR 2023 Discharge Limit (50 mg/L)')
        ax_bod.set_title(f"{plant} — Biochemical Oxygen Demand (Mean Removal: {q_d[plant]['bod_summary']['removal_efficiency_mean_pct']}%)", fontweight='semibold')
        ax_bod.set_ylabel("BOD₅ (mg/L)")
        ax_bod.legend(loc='upper right', framealpha=0.85, fontsize=8)
        ax_bod.tick_params(axis='x', rotation=25)

    fig_path_d = os.path.join(fig_dir, "fig1_cod_bod_trends_by_plant.png")
    fig.savefig(fig_path_d, dpi=300)
    plt.close(fig)
    print(f"Saved {fig_path_d}")

    # Save full exploratory analysis JSON results
    res_path = os.path.join(reports_dir, "exploratory_results.json")
    with open(res_path, "w") as f:
        json.dump(results, f, indent=2)
    print(f"Saved exploratory analysis results to {res_path}")

if __name__ == "__main__":
    run_exploratory_analysis()
