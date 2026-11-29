"""
generate_notebook.py
Generates the reproducible exploratory analysis Jupyter notebook
"""

import os
import json

base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
nb_dir = os.path.join(base_dir, "notebooks")
os.makedirs(nb_dir, exist_ok=True)

nb_content = {
    "cells": [
        {
            "cell_type": "markdown",
            "metadata": {},
            "source": [
                "# AQUAOPS — PHASE 01: REAL DATASET AUDIT & EXPLORATORY ANALYSIS\n",
                "### Official Mendeley Textile ETP Dataset (DOI: 10.17632/t48gky2cn7.1)\n",
                "**Authors:** Kazy Mohammad Iqbal Hossain & Syed Hafizur Rahman  \n",
                "**Scope:** 3 Anonymized Textile Wastewater Treatment Plants (Biological, CAS, MBR-RO), 48 Months (Jan 2022 – Dec 2025), 144 Records."
            ]
        },
        {
            "cell_type": "code",
            "execution_count": None,
            "metadata": {},
            "outputs": [],
            "source": [
                "import os\n",
                "import pandas as pd\n",
                "import numpy as np\n",
                "import scipy.stats as stats\n",
                "import matplotlib.pyplot as plt\n",
                "\n",
                "# Load standardized dataset\n",
                "data_path = os.path.join('..', 'processed', 'ETP_standardized_all_plants.csv')\n",
                "df = pd.read_csv(data_path)\n",
                "print(f'Loaded dataset with {len(df)} rows and {len(df.columns)} columns across plants: {df[\"plant\"].unique()}')"
            ]
        },
        {
            "cell_type": "markdown",
            "metadata": {},
            "source": [
                "## 1. Schema & Summary Inspection\n",
                "Verification of 48 months per plant without missing observations or duplicates."
            ]
        },
        {
            "cell_type": "code",
            "execution_count": None,
            "metadata": {},
            "outputs": [],
            "source": [
                "df.groupby('plant')[['influent_cod_mg_l', 'effluent_cod_mg_l', 'specific_electricity_kwh_m3', 'basin_svi_ml_g']].describe()"
            ]
        },
        {
            "cell_type": "markdown",
            "metadata": {},
            "source": [
                "## 2. Research Question A: Electricity Intensity vs Effluent Quality\n",
                "Investigating whether whole-plant specific electricity consumption (kWh/m³) correlates with effluent parameters."
            ]
        },
        {
            "cell_type": "code",
            "execution_count": None,
            "metadata": {},
            "outputs": [],
            "source": [
                "for plant in ['Biological', 'CAS', 'MBR-RO']:\n",
                "    p_df = df[df['plant'] == plant]\n",
                "    rho, p = stats.spearmanr(p_df['specific_electricity_kwh_m3'], p_df['effluent_cod_mg_l'])\n",
                "    print(f'{plant}: Spearman rho = {rho:.3f}, p-value = {p:.4f}')"
            ]
        },
        {
            "cell_type": "markdown",
            "metadata": {},
            "source": [
                "## 3. Research Question B: SVI vs Effluent TSS\n",
                "Evaluating whether high Sludge Volume Index (> 150 mL/g) correlates with effluent TSS carryover."
            ]
        },
        {
            "cell_type": "code",
            "execution_count": None,
            "metadata": {},
            "outputs": [],
            "source": [
                "for plant in ['Biological', 'CAS', 'MBR-RO']:\n",
                "    p_df = df[df['plant'] == plant]\n",
                "    rho, p = stats.spearmanr(p_df['basin_svi_ml_g'], p_df['effluent_tss_mg_l'])\n",
                "    print(f'{plant} (SVI vs TSS): Spearman rho = {rho:.3f}, p-value = {p:.4f}')"
            ]
        },
        {
            "cell_type": "markdown",
            "metadata": {},
            "source": [
                "## 4. Research Question C: Eid Holiday Factory Closures\n",
                "Comparing operating parameters between 9 Eid closure months and 39 normal operating months."
            ]
        },
        {
            "cell_type": "code",
            "execution_count": None,
            "metadata": {},
            "outputs": [],
            "source": [
                "for plant in ['Biological', 'CAS', 'MBR-RO']:\n",
                "    p_df = df[df['plant'] == plant]\n",
                "    eid = p_df[p_df['eid_closure_month'] == 1]['inflow_m3_month']\n",
                "    normal = p_df[p_df['eid_closure_month'] == 0]['inflow_m3_month']\n",
                "    u_stat, p = stats.mannwhitneyu(eid, normal)\n",
                "    print(f'{plant}: Mean Inflow Normal={normal.mean():.1f}, Eid={eid.mean():.1f} (Δ {((eid.mean()-normal.mean())/normal.mean())*100:.1f}%, p={p:.4f})')"
            ]
        },
        {
            "cell_type": "markdown",
            "metadata": {},
            "source": [
                "## 5. Research Question D: Influent & Effluent COD/BOD and Seasonal Dynamics\n",
                "Analyzing mixed liquor temperature covariation with biological process stress indicators."
            ]
        },
        {
            "cell_type": "code",
            "execution_count": None,
            "metadata": {},
            "outputs": [],
            "source": [
                "for plant in ['Biological', 'CAS', 'MBR-RO']:\n",
                "    p_df = df[df['plant'] == plant]\n",
                "    rho_do, p_do = stats.spearmanr(p_df['mlt_c'], p_df['basin_do_mg_l'])\n",
                "    rho_svi, p_svi = stats.spearmanr(p_df['mlt_c'], p_df['basin_svi_ml_g'])\n",
                "    print(f'{plant}: MLT vs DO rho = {rho_do:.3f} (p={p_do:.4f}) | MLT vs SVI rho = {rho_svi:.3f} (p={p_svi:.4f})')"
            ]
        }
    ],
    "metadata": {
        "language_info": {
            "name": "python"
        }
    },
    "nbformat": 4,
    "nbformat_minor": 4
}

nb_path = os.path.join(nb_dir, "exploratory_data_analysis.ipynb")
with open(nb_path, "w", encoding="utf-8") as f:
    json.dump(nb_content, f, indent=2)
print(f"Generated notebook at {nb_path}")
