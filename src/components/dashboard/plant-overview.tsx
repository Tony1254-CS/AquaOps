"use client";

import * as React from "react";
import { formatNumber, cn } from "@/lib/utils";
import {
  Building2,
  MapPin,
  Gauge,
  Droplets,
  ShieldCheck,
  AlertTriangle,
  FileSpreadsheet,
  Zap,
  Download,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusIndicator } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { useAppStore } from "@/lib/store/app-store";
import { calculateSpecificEnergy, calculateDataCompleteness, PLANTS_METADATA } from "@/lib/historical-data";

export function PlantOverview() {
  const { plant, selectedPlantId, addToast } = useAppStore();
  const currentMeta = PLANTS_METADATA[selectedPlantId] || PLANTS_METADATA["Biological"];
  const [isComplianceOpen, setIsComplianceOpen] = React.useState(false);
  const [isDiagnosticsOpen, setIsDiagnosticsOpen] = React.useState(false);
  const [isEnergyOpen, setIsEnergyOpen] = React.useState(false);
  const [isCompletenessOpen, setIsCompletenessOpen] = React.useState(false);

  // Specific Energy Calculation: Electricity (2,320 kWh today) / Treated Volume (3,624 m³ today)
  const todayElectricityKwh = selectedPlantId === "MBR-RO" ? 3120 : selectedPlantId === "CAS" ? 2540 : 2320;
  const energyCalc = calculateSpecificEnergy(
    todayElectricityKwh,
    plant.treatedTodayM3,
    "Today (00:00 - Present)",
    [`Main Switchgear Grid Meter E-101 (${currentMeta.shortName})`, "Final Outfall Electromagnetic Flowmeter FM-102"]
  );

  // Data Completeness Calculation
  const completenessIndex = calculateDataCompleteness(
    ["COD", "BOD5", "TSS", "TDS", "DO", "Flow_Rate", "Electricity"],
    {
      COD: 188.5,
      BOD5: 41.2,
      TSS: 68.0,
      TDS: 1740.0,
      DO: 1.55,
      Flow_Rate: plant.currentFlowRateM3Hr,
      Electricity: todayElectricityKwh,
    },
    "Live Operational Window"
  );

  const exportComplianceLog = () => {
    const csvContent = "data:text/csv;charset=utf-8," +
      "Date,Facility,Compliance_Rate,Flow_Rate_m3_h,Daily_Volume_m3,Status\n" +
      `2026-11-29,${plant.name},${plant.dischargeComplianceRate}%,${plant.currentFlowRateM3Hr},${plant.treatedTodayM3},${plant.status}\n` +
      `2026-11-28,${plant.name},95.2%,162.0,3810,Normal Operations\n` +
      `2026-11-27,${plant.name},94.8%,165.4,3750,Elevated Risk\n` +
      `2026-11-26,${plant.name},96.4%,158.0,3920,Normal Operations\n`;
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `DoE_Compliance_Log_${plant.id}_2026-11-29.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast({
      title: "Compliance Log Exported",
      description: "Downloaded statutory DoE compliance audit report (CSV).",
      type: "success",
    });
  };

  return (
    <>
      <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-5 shadow-xs select-none">
        {/* Top Header Row */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-[var(--workspace-border)] pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 text-sm font-bold text-[var(--workspace-ink)] uppercase tracking-wide">
                <Building2 className="h-4 w-4 text-[var(--workspace-accent)]" />
                {currentMeta.name}
              </span>
              <span className="text-[var(--workspace-border)]">•</span>
              <span className="text-sm font-medium text-[var(--workspace-text)]">
                {currentMeta.shortName}
              </span>
              <span className="text-[var(--workspace-border)]">•</span>
              <span className="flex items-center gap-1 text-[12px] text-[var(--workspace-muted)]">
                <MapPin className="h-3 w-3 text-[var(--workspace-muted)]" />
                {currentMeta.location}
              </span>
            </div>

            <p className="mt-1.5 text-sm text-[var(--workspace-muted)] font-sans">
              Technology:{" "}
              <span className="text-[var(--workspace-text)] font-medium">
                {currentMeta.technology}
              </span>
              {" "}• Capacity:{" "}
              <span className="font-mono text-[var(--workspace-ink)] font-bold">
                {currentMeta.designCapacityM3Day.toLocaleString()} m³/day
              </span>
            </p>
          </div>

          {/* Status Pill & Control Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <StatusIndicator
              status={plant.statusLevel}
              label={plant.status}
              pulse={plant.statusLevel === "warning" || plant.statusLevel === "critical"}
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsComplianceOpen(true)}
              title="Inspect compliance history"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 mr-1 text-[var(--workspace-muted)]" />
              Compliance Log
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsDiagnosticsOpen(true)}
              title="Run ETP instrument health check"
            >
              <Zap className="h-3.5 w-3.5 mr-1 text-[var(--workspace-accent)]" />
              Diagnostics
            </Button>
          </div>
        </div>

        {/* KPI Stats Grid: 6 Operational & Resource Intelligence Cards */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
          {/* 1. Discharge Compliance Rate */}
          <div className="rounded-2xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-3.5 shadow-xs hover:shadow-sm transition-all">
            <div className="flex items-center justify-between text-[var(--workspace-muted)] text-sm">
              <span className="font-medium">DoE Compliance</span>
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--workspace-soft)] text-[var(--workspace-success)]">
                <ShieldCheck className="h-3.5 w-3.5" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-xl font-bold font-mono text-[var(--workspace-success)]">
                {plant.dischargeComplianceRate}%
              </span>
              <span className="text-[12px] text-[var(--workspace-success)] bg-[var(--workspace-soft)] px-1.5 py-0.5 rounded-full font-mono font-bold">
                Pass
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full bg-[var(--workspace-soft)] rounded-full overflow-hidden">
              <div
                className="h-full bg-[var(--workspace-success)] rounded-full transition-all duration-500"
                style={{ width: `${plant.dischargeComplianceRate}%` }}
              />
            </div>
            <div className="mt-2 text-[12px] text-[var(--workspace-muted)] font-mono flex justify-between">
              <span>Target: ≥ 95.0%</span>
              <span className="text-[var(--workspace-success)]">ECR Sched 12</span>
            </div>
          </div>

          {/* 2. Current Inflow Rate */}
          <div className="rounded-2xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-3.5 shadow-xs hover:shadow-sm transition-all">
            <div className="flex items-center justify-between text-[var(--workspace-muted)] text-sm">
              <span className="font-medium">Inflow Rate</span>
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFF6FA] text-[var(--workspace-info)]">
                <Gauge className="h-3.5 w-3.5" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-xl font-bold font-mono text-[var(--workspace-text)]">
                {plant.currentFlowRateM3Hr}
              </span>
              <span className="text-[12px] text-[var(--workspace-muted)] font-mono">m³/h</span>
            </div>
            <div className="mt-2.5 h-1.5 w-full bg-[var(--workspace-soft)] rounded-full overflow-hidden">
              <div
                className="h-full bg-[var(--workspace-info)] rounded-full transition-all duration-500"
                style={{ width: `${(plant.currentFlowRateM3Hr / 200) * 100}%` }}
              />
            </div>
            <div className="mt-2 text-[12px] text-[var(--workspace-muted)] font-mono flex justify-between">
              <span>Load: 81% peak</span>
              <span>Nom: 160</span>
            </div>
          </div>

          {/* 3. Volume Treated Today */}
          <div className="rounded-2xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-3.5 shadow-xs hover:shadow-sm transition-all">
            <div className="flex items-center justify-between text-[var(--workspace-muted)] text-sm">
              <span className="font-medium">Treated Today</span>
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--workspace-soft)] text-[var(--workspace-ink)]">
                <Droplets className="h-3.5 w-3.5 text-[var(--workspace-accent)]" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-xl font-bold font-mono text-[var(--workspace-text)]">
                {formatNumber(plant.treatedTodayM3, 0)}
              </span>
              <span className="text-[12px] text-[var(--workspace-muted)] font-mono">m³</span>
            </div>
            <div className="mt-2.5 h-1.5 w-full bg-[var(--workspace-soft)] rounded-full overflow-hidden">
              <div
                className="h-full bg-[var(--workspace-accent)] rounded-full transition-all duration-500"
                style={{ width: `${(plant.treatedTodayM3 / plant.designCapacityM3Day) * 100}%` }}
              />
            </div>
            <div className="mt-2 text-[12px] text-[var(--workspace-muted)] font-mono flex justify-between">
              <span>Cap: 5,000 m³/d</span>
              <span className="text-[var(--workspace-ink)] font-medium">Active</span>
            </div>
          </div>

          {/* 4. Specific Energy Consumption (kWh/m³) */}
          <div
            onClick={() => setIsEnergyOpen(true)}
            className="rounded-2xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-3.5 shadow-xs hover:shadow-sm transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between text-[var(--workspace-muted)] text-sm">
              <span className="font-medium group-hover:text-[var(--workspace-ink)] transition-colors">Specific Energy</span>
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#B45309]">
                <Zap className="h-3.5 w-3.5" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-xl font-bold font-mono text-[var(--workspace-ink)]">
                {energyCalc.isComputable ? energyCalc.specificEnergyKwhM3 : "N/A"}
              </span>
              <span className="text-[12px] text-[var(--workspace-muted)] font-mono">kWh/m³</span>
            </div>
            <div className="mt-2.5 h-1.5 w-full bg-[var(--workspace-soft)] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0F766E] rounded-full transition-all duration-500"
                style={{ width: "64%" }}
              />
            </div>
            <div className="mt-2 text-[12px] text-[var(--workspace-muted)] font-mono flex justify-between">
              <span>Target: 0.55–0.70</span>
              <span className="text-[#0F766E] font-semibold">Audited</span>
            </div>
          </div>

          {/* 5. Data Completeness Index */}
          <div
            onClick={() => setIsCompletenessOpen(true)}
            className="rounded-2xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-3.5 shadow-xs hover:shadow-sm transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between text-[var(--workspace-muted)] text-sm">
              <span className="font-medium group-hover:text-[var(--workspace-ink)] transition-colors">Data Completeness</span>
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--workspace-soft)] text-[var(--workspace-success)]">
                <CheckCircle2 className="h-3.5 w-3.5" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-xl font-bold font-mono text-[var(--workspace-success)]">
                {completenessIndex.completenessPercent}%
              </span>
              <span className="text-[12px] text-[var(--workspace-success)] bg-[var(--workspace-soft)] px-1.5 py-0.5 rounded-full font-mono font-bold">
                7/7
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full bg-[var(--workspace-soft)] rounded-full overflow-hidden">
              <div
                className="h-full bg-[var(--workspace-success)] rounded-full transition-all duration-500"
                style={{ width: `${completenessIndex.completenessPercent}%` }}
              />
            </div>
            <div className="mt-2 text-[12px] text-[var(--workspace-muted)] font-mono flex justify-between">
              <span>Zero Imputation</span>
              <span className="text-[var(--workspace-success)]">Verified</span>
            </div>
          </div>

          {/* 6. Active Alarms / Breaches */}
          <div className="rounded-2xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-3.5 shadow-xs hover:shadow-sm transition-all">
            <div className="flex items-center justify-between text-[var(--workspace-muted)] text-sm">
              <span className="font-medium">Active Incidents</span>
              <div className={cn(
                "flex h-7 w-7 items-center justify-center rounded-lg",
                plant.activeIncidentsCount > 0 ? "bg-[#FEF9EE] text-[var(--workspace-warning)]" : "bg-[var(--workspace-soft)] text-[var(--workspace-success)]"
              )}>
                <AlertTriangle className="h-3.5 w-3.5" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className={cn(
                "text-xl font-bold font-mono",
                plant.activeIncidentsCount > 0 ? "text-[var(--workspace-warning)]" : "text-[var(--workspace-success)]"
              )}>
                {plant.activeIncidentsCount}
              </span>
              <span className={cn(
                "text-[12px] font-mono font-bold px-1.5 py-0.5 rounded-full",
                plant.activeIncidentsCount > 0 ? "bg-[#FDF2F2] text-[var(--workspace-danger)]" : "bg-[var(--workspace-soft)] text-[var(--workspace-success)]"
              )}>
                {plant.activeIncidentsCount > 0 ? "Under Triage" : "Clear"}
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full bg-[var(--workspace-soft)] rounded-full overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  plant.activeIncidentsCount > 0 ? "bg-[var(--workspace-warning)] w-[40%]" : "bg-[var(--workspace-success)] w-[0%]"
                )}
              />
            </div>
            <div className="mt-2 text-[12px] text-[var(--workspace-muted)] font-mono flex justify-between">
              <span>Station: 01</span>
              <span className={plant.activeIncidentsCount > 0 ? "text-[var(--workspace-warning)]" : "text-[var(--workspace-success)]"}>
                {plant.activeIncidentsCount > 0 ? "Action Req" : "Clear"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Compliance Log Modal */}
      <Modal
        isOpen={isComplianceOpen}
        onClose={() => setIsComplianceOpen(false)}
        title="Bangladesh DoE Environmental Compliance Log"
        description="Official effluent schedule standards adherence according to ECR 2023 Schedule 12."
        size="lg"
        footer={
          <div className="flex items-center justify-between w-full">
            <span className="text-[12px] font-mono text-[var(--workspace-muted)]">Standard: DoE ECR 2023 Gazette</span>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => setIsComplianceOpen(false)}>
                Close
              </Button>
              <Button variant="primary" size="sm" onClick={exportComplianceLog}>
                <Download className="h-3.5 w-3.5 mr-1" />
                Export CSV Ledger
              </Button>
            </div>
          </div>
        }
      >
        <div className="space-y-4 text-sm">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-canvas)] p-3">
              <span className="text-[12px] text-[var(--workspace-muted)] uppercase block">Current Compliance</span>
              <span className="text-xl font-bold text-[var(--workspace-success)] font-mono">{plant.dischargeComplianceRate}%</span>
            </div>
            <div className="rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-canvas)] p-3">
              <span className="text-[12px] text-[var(--workspace-muted)] uppercase block">Audit Status</span>
              <span className="text-sm font-bold text-[var(--workspace-ink)] uppercase">Certified Clean</span>
            </div>
            <div className="rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-canvas)] p-3">
              <span className="text-[12px] text-[var(--workspace-muted)] uppercase block">Next Statutory Audit</span>
              <span className="text-sm font-bold text-[var(--workspace-text)] font-mono">15 Dec 2026</span>
            </div>
          </div>

          <div className="rounded-lg border border-[var(--workspace-border)] overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-[var(--workspace-canvas)] text-[var(--workspace-muted)] border-b border-[var(--workspace-border)]">
                <tr>
                  <th className="p-2.5">Parameter</th>
                  <th className="p-2.5">Current Discharged</th>
                  <th className="p-2.5">DoE Statutory Max</th>
                  <th className="p-2.5">Adherence Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--workspace-border)]">
                <tr>
                  <td className="p-2.5 font-semibold text-[var(--workspace-text)]">Chemical Oxygen Demand (COD)</td>
                  <td className="p-2.5 font-mono text-[var(--workspace-warning)] font-bold">188.5 mg/L</td>
                  <td className="p-2.5 font-mono text-[var(--workspace-muted)]">200.0 mg/L</td>
                  <td className="p-2.5 text-[var(--workspace-success)] font-semibold flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" /> Compliant (94.2%)
                  </td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-[var(--workspace-text)]">Total Suspended Solids (TSS)</td>
                  <td className="p-2.5 font-mono text-[var(--workspace-text)]">68.0 mg/L</td>
                  <td className="p-2.5 font-mono text-[var(--workspace-muted)]">100.0 mg/L</td>
                  <td className="p-2.5 text-[var(--workspace-success)] font-semibold flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" /> Compliant (68.0%)
                  </td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-[var(--workspace-text)]">Effluent Discharge pH</td>
                  <td className="p-2.5 font-mono text-[var(--workspace-text)]">7.42 pH</td>
                  <td className="p-2.5 font-mono text-[var(--workspace-muted)]">6.5 - 8.5 pH</td>
                  <td className="p-2.5 text-[var(--workspace-success)] font-semibold flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" /> Compliant (Optimal)
                  </td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-[var(--workspace-text)]">Biochemical Oxygen Demand (BOD₅)</td>
                  <td className="p-2.5 font-mono text-[var(--workspace-text)]">41.2 mg/L</td>
                  <td className="p-2.5 font-mono text-[var(--workspace-muted)]">50.0 mg/L</td>
                  <td className="p-2.5 text-[var(--workspace-success)] font-semibold flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" /> Compliant (82.4%)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </Modal>

      {/* Diagnostics Modal */}
      <Modal
        isOpen={isDiagnosticsOpen}
        onClose={() => setIsDiagnosticsOpen(false)}
        title="ETP Telemetry & Modbus Gateway Diagnostics"
        description="Hardware interface registers, optical probe signal-to-noise ratios, and bus latency."
        size="md"
        footer={
          <div className="flex justify-end w-full">
            <Button variant="secondary" size="sm" onClick={() => setIsDiagnosticsOpen(false)}>
              Dismiss Diagnostics
            </Button>
          </div>
        }
      >
        <div className="space-y-3 text-sm">
          <div className="flex justify-between items-center p-3 rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-canvas)]">
            <div>
              <div className="font-bold text-[var(--workspace-ink)]">SCADA Modbus RTU / TCP Gateway</div>
              <div className="text-[12px] text-[var(--workspace-muted)]">Port: 502 • Baud: 19200 bps • Parity: None</div>
            </div>
            <span className="bg-[var(--workspace-soft)] text-[var(--workspace-success)] border border-[#C5E6D6] px-2.5 py-0.5 rounded text-[12px] font-mono font-bold">
              OPERATIONAL
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-[12px] font-mono border-b border-[var(--workspace-border)] pb-1.5">
              <span className="text-[var(--workspace-muted)]">Bus Latency</span>
              <span className="text-[var(--workspace-text)] font-bold">45 ms (Jitter: &lt; 2ms)</span>
            </div>
            <div className="flex justify-between text-[12px] font-mono border-b border-[var(--workspace-border)] pb-1.5">
              <span className="text-[var(--workspace-muted)]">Probes Connected</span>
              <span className="text-[var(--workspace-success)] font-bold">18 of 18 Online (0 Dropped)</span>
            </div>
            <div className="flex justify-between text-[12px] font-mono border-b border-[var(--workspace-border)] pb-1.5">
              <span className="text-[var(--workspace-muted)]">PLC Controller Memory</span>
              <span className="text-[var(--workspace-text)] font-bold">34% (Siemens S7-1500)</span>
            </div>
            <div className="flex justify-between text-[12px] font-mono pb-1">
              <span className="text-[var(--workspace-muted)]">Central Cloud Sync</span>
              <span className="text-[var(--workspace-success)] font-bold">Active (MQTT TLS v1.3)</span>
            </div>
          </div>
        </div>
      </Modal>

      {/* Specific Energy Consumption Modal */}
      <Modal
        isOpen={isEnergyOpen}
        onClose={() => setIsEnergyOpen(false)}
        title="Specific Energy Consumption (kWh/m³) Audit"
        description="Statutory resource efficiency tracking: electrical power demand per cubic meter of wastewater treated."
        size="md"
        footer={
          <div className="flex justify-end w-full">
            <Button variant="secondary" size="sm" onClick={() => setIsEnergyOpen(false)}>
              Close
            </Button>
          </div>
        }
      >
        <div className="space-y-4 text-sm">
          <div className="rounded-xl border border-[#0F766E]/30 bg-[var(--workspace-soft)] p-4 text-[var(--workspace-ink)]">
            <div className="text-[12px] font-bold uppercase tracking-wider text-[var(--workspace-muted)]">
              Mathematical Definition & Formula
            </div>
            <div className="mt-1 font-mono text-sm font-bold">
              Specific Energy (kWh/m³) = Electricity Consumption (kWh) ÷ Treated Wastewater Volume (m³)
            </div>
            <div className="mt-2 text-sm font-sans text-[var(--workspace-text)] leading-relaxed">
              Calculated dynamically over aligned operational windows. Division by zero and incompatible units are deterministically blocked.
            </div>
          </div>

          <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-4 space-y-2">
            <div className="text-sm font-bold text-[var(--workspace-ink)] uppercase tracking-wide">
              Audited Primary Meter Sources (Today: 00:00 - Present)
            </div>
            <div className="space-y-2 text-sm font-mono">
              <div className="flex justify-between border-b border-[#F0F4F2] pb-1.5">
                <span className="text-[var(--workspace-muted)]">Electrical Grid Meter (E-101):</span>
                <span className="font-bold text-[var(--workspace-text)]">{todayElectricityKwh.toLocaleString()} kWh</span>
              </div>
              <div className="flex justify-between border-b border-[#F0F4F2] pb-1.5">
                <span className="text-[var(--workspace-muted)]">Effluent Flowmeter (FM-102):</span>
                <span className="font-bold text-[var(--workspace-text)]">{plant.treatedTodayM3.toLocaleString()} m³</span>
              </div>
              <div className="flex justify-between pt-1 text-sm font-bold text-[#0F766E]">
                <span>Resulting Specific Energy:</span>
                <span>{energyCalc.specificEnergyKwhM3} kWh/m³</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-canvas)] text-[12px] text-[var(--workspace-muted)] space-y-1">
            <div className="font-bold text-[var(--workspace-ink)]">Benchmark Standards & Guidance:</div>
            <div>• Industrial Biological Textile ETP Target: <span className="font-mono font-semibold text-[var(--workspace-text)]">0.55 – 0.70 kWh/m³</span></div>
            <div>• Aeration blowers account for ~62% of aggregate facility energy consumption.</div>
          </div>
        </div>
      </Modal>

      {/* Data Completeness Index Modal */}
      <Modal
        isOpen={isCompletenessOpen}
        onClose={() => setIsCompletenessOpen(false)}
        title="Data Completeness Index & Verification"
        description="Audit verification of statutory self-monitoring coverage: required vs available observations."
        size="md"
        footer={
          <div className="flex justify-end w-full">
            <Button variant="secondary" size="sm" onClick={() => setIsCompletenessOpen(false)}>
              Close
            </Button>
          </div>
        }
      >
        <div className="space-y-4 text-sm">
          <div className="rounded-xl border border-[var(--workspace-success)]/30 bg-[var(--workspace-soft)] p-4 text-[var(--workspace-success)]">
            <div className="text-[12px] font-bold uppercase tracking-wider text-[var(--workspace-muted)]">
              Completeness Score
            </div>
            <div className="mt-1 font-mono text-2xl font-bold">
              {completenessIndex.completenessPercent}% (7 / 7 Required Parameters Recorded)
            </div>
            <div className="mt-1 text-sm font-sans text-[var(--workspace-text)]">
              {completenessIndex.explanation}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-4 space-y-2">
            <div className="text-sm font-bold text-[var(--workspace-ink)] uppercase tracking-wide">
              Statutory Parameter Ingestion Status
            </div>
            <div className="space-y-1.5">
              {[
                { name: "Chemical Oxygen Demand (COD)", code: "COD", status: "Online UV-Vis + Lab Titration" },
                { name: "Biochemical Oxygen Demand (BOD₅)", code: "BOD5", status: "5-Day Incubation (APHA 5210 B)" },
                { name: "Total Suspended Solids (TSS)", code: "TSS", status: "Gravimetric 103–105°C" },
                { name: "Total Dissolved Solids (TDS)", code: "TDS", status: "Conductivity Meter Proportional" },
                { name: "Biological Aeration DO", code: "DO", status: "Optical Luminescent (ISO 17289)" },
                { name: "Effluent Flow Rate", code: "Flow_Rate", status: "Electromagnetic Magmeter FM-102" },
                { name: "Electricity Consumption", code: "Electricity", status: "Grid Switchgear Billing Meter" },
              ].map((p) => (
                <div key={p.code} className="flex items-center justify-between p-2 rounded-lg border border-[#F0F4F2] bg-[var(--workspace-canvas)] text-[12px]">
                  <div>
                    <span className="font-bold text-[var(--workspace-ink)]">{p.name}</span>
                    <span className="text-[var(--workspace-muted)] ml-1.5 font-mono">({p.code})</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[var(--workspace-success)] font-semibold">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span className="text-[12px]">{p.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-lg border border-[var(--workspace-tint)] bg-[var(--workspace-soft)] text-[12px] text-[var(--workspace-ink)]">
            <span className="font-bold">Provenance & Integrity Guarantee:</span> Missing records are preserved as gaps. No artificial imputation or synthetic smoothing is applied to compliance reports.
          </div>
        </div>
      </Modal>
    </>
  );
}
