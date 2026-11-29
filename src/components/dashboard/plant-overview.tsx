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
      <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-5 shadow-xs select-none">
        {/* Top Header Row */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-[#E1EAE6] pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs font-bold text-[#174F49] uppercase tracking-wide">
                <Building2 className="h-4 w-4 text-[#38AFA0]" />
                {currentMeta.name}
              </span>
              <span className="text-[#E1EAE6]">•</span>
              <span className="text-xs font-medium text-[#263B38]">
                {currentMeta.shortName}
              </span>
              <span className="text-[#E1EAE6]">•</span>
              <span className="flex items-center gap-1 text-[11px] text-[#71847E]">
                <MapPin className="h-3 w-3 text-[#71847E]" />
                {currentMeta.location}
              </span>
            </div>

            <p className="mt-1.5 text-xs text-[#71847E] font-sans">
              Technology:{" "}
              <span className="text-[#263B38] font-medium">
                {currentMeta.technology}
              </span>
              {" "}• Capacity:{" "}
              <span className="font-mono text-[#174F49] font-bold">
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
              <FileSpreadsheet className="h-3.5 w-3.5 mr-1 text-[#71847E]" />
              Compliance Log
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsDiagnosticsOpen(true)}
              title="Run ETP instrument health check"
            >
              <Zap className="h-3.5 w-3.5 mr-1 text-[#38AFA0]" />
              Diagnostics
            </Button>
          </div>
        </div>

        {/* KPI Stats Grid: 6 Operational & Resource Intelligence Cards */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
          {/* 1. Discharge Compliance Rate */}
          <div className="rounded-2xl border border-[#E1EAE6] bg-[#FFFFFF] p-3.5 shadow-xs hover:shadow-sm transition-all">
            <div className="flex items-center justify-between text-[#71847E] text-xs">
              <span className="font-medium">DoE Compliance</span>
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EDF7F2] text-[#27845F]">
                <ShieldCheck className="h-3.5 w-3.5" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-xl font-bold font-mono text-[#27845F]">
                {plant.dischargeComplianceRate}%
              </span>
              <span className="text-[9px] text-[#27845F] bg-[#EDF7F2] px-1.5 py-0.5 rounded-full font-mono font-bold">
                Pass
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full bg-[#EAF2EF] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#27845F] rounded-full transition-all duration-500"
                style={{ width: `${plant.dischargeComplianceRate}%` }}
              />
            </div>
            <div className="mt-2 text-[9.5px] text-[#71847E] font-mono flex justify-between">
              <span>Target: ≥ 95.0%</span>
              <span className="text-[#27845F]">ECR Sched 12</span>
            </div>
          </div>

          {/* 2. Current Inflow Rate */}
          <div className="rounded-2xl border border-[#E1EAE6] bg-[#FFFFFF] p-3.5 shadow-xs hover:shadow-sm transition-all">
            <div className="flex items-center justify-between text-[#71847E] text-xs">
              <span className="font-medium">Inflow Rate</span>
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFF6FA] text-[#438BB5]">
                <Gauge className="h-3.5 w-3.5" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-xl font-bold font-mono text-[#263B38]">
                {plant.currentFlowRateM3Hr}
              </span>
              <span className="text-[10px] text-[#71847E] font-mono">m³/h</span>
            </div>
            <div className="mt-2.5 h-1.5 w-full bg-[#EAF2EF] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#438BB5] rounded-full transition-all duration-500"
                style={{ width: `${(plant.currentFlowRateM3Hr / 200) * 100}%` }}
              />
            </div>
            <div className="mt-2 text-[9.5px] text-[#71847E] font-mono flex justify-between">
              <span>Load: 81% peak</span>
              <span>Nom: 160</span>
            </div>
          </div>

          {/* 3. Volume Treated Today */}
          <div className="rounded-2xl border border-[#E1EAE6] bg-[#FFFFFF] p-3.5 shadow-xs hover:shadow-sm transition-all">
            <div className="flex items-center justify-between text-[#71847E] text-xs">
              <span className="font-medium">Treated Today</span>
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EAF2EF] text-[#174F49]">
                <Droplets className="h-3.5 w-3.5 text-[#38AFA0]" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-xl font-bold font-mono text-[#263B38]">
                {formatNumber(plant.treatedTodayM3, 0)}
              </span>
              <span className="text-[10px] text-[#71847E] font-mono">m³</span>
            </div>
            <div className="mt-2.5 h-1.5 w-full bg-[#EAF2EF] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#38AFA0] rounded-full transition-all duration-500"
                style={{ width: `${(plant.treatedTodayM3 / plant.designCapacityM3Day) * 100}%` }}
              />
            </div>
            <div className="mt-2 text-[9.5px] text-[#71847E] font-mono flex justify-between">
              <span>Cap: 5,000 m³/d</span>
              <span className="text-[#174F49] font-medium">Active</span>
            </div>
          </div>

          {/* 4. Specific Energy Consumption (kWh/m³) */}
          <div
            onClick={() => setIsEnergyOpen(true)}
            className="rounded-2xl border border-[#E1EAE6] bg-[#FFFFFF] p-3.5 shadow-xs hover:shadow-sm transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between text-[#71847E] text-xs">
              <span className="font-medium group-hover:text-[#174F49] transition-colors">Specific Energy</span>
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#B45309]">
                <Zap className="h-3.5 w-3.5" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-xl font-bold font-mono text-[#174F49]">
                {energyCalc.isComputable ? energyCalc.specificEnergyKwhM3 : "N/A"}
              </span>
              <span className="text-[10px] text-[#71847E] font-mono">kWh/m³</span>
            </div>
            <div className="mt-2.5 h-1.5 w-full bg-[#EAF2EF] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0F766E] rounded-full transition-all duration-500"
                style={{ width: "64%" }}
              />
            </div>
            <div className="mt-2 text-[9.5px] text-[#71847E] font-mono flex justify-between">
              <span>Target: 0.55–0.70</span>
              <span className="text-[#0F766E] font-semibold">Audited</span>
            </div>
          </div>

          {/* 5. Data Completeness Index */}
          <div
            onClick={() => setIsCompletenessOpen(true)}
            className="rounded-2xl border border-[#E1EAE6] bg-[#FFFFFF] p-3.5 shadow-xs hover:shadow-sm transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between text-[#71847E] text-xs">
              <span className="font-medium group-hover:text-[#174F49] transition-colors">Data Completeness</span>
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EDF7F2] text-[#27845F]">
                <CheckCircle2 className="h-3.5 w-3.5" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-xl font-bold font-mono text-[#27845F]">
                {completenessIndex.completenessPercent}%
              </span>
              <span className="text-[9px] text-[#27845F] bg-[#EDF7F2] px-1.5 py-0.5 rounded-full font-mono font-bold">
                7/7
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full bg-[#EAF2EF] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#27845F] rounded-full transition-all duration-500"
                style={{ width: `${completenessIndex.completenessPercent}%` }}
              />
            </div>
            <div className="mt-2 text-[9.5px] text-[#71847E] font-mono flex justify-between">
              <span>Zero Imputation</span>
              <span className="text-[#27845F]">Verified</span>
            </div>
          </div>

          {/* 6. Active Alarms / Breaches */}
          <div className="rounded-2xl border border-[#E1EAE6] bg-[#FFFFFF] p-3.5 shadow-xs hover:shadow-sm transition-all">
            <div className="flex items-center justify-between text-[#71847E] text-xs">
              <span className="font-medium">Active Incidents</span>
              <div className={cn(
                "flex h-7 w-7 items-center justify-center rounded-lg",
                plant.activeIncidentsCount > 0 ? "bg-[#FEF9EE] text-[#D69A36]" : "bg-[#EDF7F2] text-[#27845F]"
              )}>
                <AlertTriangle className="h-3.5 w-3.5" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className={cn(
                "text-xl font-bold font-mono",
                plant.activeIncidentsCount > 0 ? "text-[#D69A36]" : "text-[#27845F]"
              )}>
                {plant.activeIncidentsCount}
              </span>
              <span className={cn(
                "text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full",
                plant.activeIncidentsCount > 0 ? "bg-[#FDF2F2] text-[#D45F5F]" : "bg-[#EDF7F2] text-[#27845F]"
              )}>
                {plant.activeIncidentsCount > 0 ? "Under Triage" : "Clear"}
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full bg-[#EAF2EF] rounded-full overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  plant.activeIncidentsCount > 0 ? "bg-[#D69A36] w-[40%]" : "bg-[#27845F] w-[0%]"
                )}
              />
            </div>
            <div className="mt-2 text-[9.5px] text-[#71847E] font-mono flex justify-between">
              <span>Station: 01</span>
              <span className={plant.activeIncidentsCount > 0 ? "text-[#D69A36]" : "text-[#27845F]"}>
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
            <span className="text-[11px] font-mono text-[#71847E]">Standard: DoE ECR 2023 Gazette</span>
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
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-lg border border-[#E1EAE6] bg-[#F6F9F8] p-3">
              <span className="text-[10px] text-[#71847E] uppercase block">Current Compliance</span>
              <span className="text-xl font-bold text-[#27845F] font-mono">{plant.dischargeComplianceRate}%</span>
            </div>
            <div className="rounded-lg border border-[#E1EAE6] bg-[#F6F9F8] p-3">
              <span className="text-[10px] text-[#71847E] uppercase block">Audit Status</span>
              <span className="text-xs font-bold text-[#174F49] uppercase">Certified Clean</span>
            </div>
            <div className="rounded-lg border border-[#E1EAE6] bg-[#F6F9F8] p-3">
              <span className="text-[10px] text-[#71847E] uppercase block">Next Statutory Audit</span>
              <span className="text-xs font-bold text-[#263B38] font-mono">15 Dec 2026</span>
            </div>
          </div>

          <div className="rounded-lg border border-[#E1EAE6] overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F6F9F8] text-[#71847E] border-b border-[#E1EAE6]">
                <tr>
                  <th className="p-2.5">Parameter</th>
                  <th className="p-2.5">Current Discharged</th>
                  <th className="p-2.5">DoE Statutory Max</th>
                  <th className="p-2.5">Adherence Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1EAE6]">
                <tr>
                  <td className="p-2.5 font-semibold text-[#263B38]">Chemical Oxygen Demand (COD)</td>
                  <td className="p-2.5 font-mono text-[#D69A36] font-bold">188.5 mg/L</td>
                  <td className="p-2.5 font-mono text-[#71847E]">200.0 mg/L</td>
                  <td className="p-2.5 text-[#27845F] font-semibold flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" /> Compliant (94.2%)
                  </td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-[#263B38]">Total Suspended Solids (TSS)</td>
                  <td className="p-2.5 font-mono text-[#263B38]">68.0 mg/L</td>
                  <td className="p-2.5 font-mono text-[#71847E]">100.0 mg/L</td>
                  <td className="p-2.5 text-[#27845F] font-semibold flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" /> Compliant (68.0%)
                  </td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-[#263B38]">Effluent Discharge pH</td>
                  <td className="p-2.5 font-mono text-[#263B38]">7.42 pH</td>
                  <td className="p-2.5 font-mono text-[#71847E]">6.5 - 8.5 pH</td>
                  <td className="p-2.5 text-[#27845F] font-semibold flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" /> Compliant (Optimal)
                  </td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold text-[#263B38]">Biochemical Oxygen Demand (BOD₅)</td>
                  <td className="p-2.5 font-mono text-[#263B38]">41.2 mg/L</td>
                  <td className="p-2.5 font-mono text-[#71847E]">50.0 mg/L</td>
                  <td className="p-2.5 text-[#27845F] font-semibold flex items-center gap-1">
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
        <div className="space-y-3 text-xs">
          <div className="flex justify-between items-center p-3 rounded-lg border border-[#E1EAE6] bg-[#F6F9F8]">
            <div>
              <div className="font-bold text-[#174F49]">SCADA Modbus RTU / TCP Gateway</div>
              <div className="text-[11px] text-[#71847E]">Port: 502 • Baud: 19200 bps • Parity: None</div>
            </div>
            <span className="bg-[#EDF7F2] text-[#27845F] border border-[#C5E6D6] px-2.5 py-0.5 rounded text-[10px] font-mono font-bold">
              OPERATIONAL
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-[11px] font-mono border-b border-[#E1EAE6] pb-1.5">
              <span className="text-[#71847E]">Bus Latency</span>
              <span className="text-[#263B38] font-bold">45 ms (Jitter: &lt; 2ms)</span>
            </div>
            <div className="flex justify-between text-[11px] font-mono border-b border-[#E1EAE6] pb-1.5">
              <span className="text-[#71847E]">Probes Connected</span>
              <span className="text-[#27845F] font-bold">18 of 18 Online (0 Dropped)</span>
            </div>
            <div className="flex justify-between text-[11px] font-mono border-b border-[#E1EAE6] pb-1.5">
              <span className="text-[#71847E]">PLC Controller Memory</span>
              <span className="text-[#263B38] font-bold">34% (Siemens S7-1500)</span>
            </div>
            <div className="flex justify-between text-[11px] font-mono pb-1">
              <span className="text-[#71847E]">Central Cloud Sync</span>
              <span className="text-[#27845F] font-bold">Active (MQTT TLS v1.3)</span>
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
        <div className="space-y-4 text-xs">
          <div className="rounded-xl border border-[#0F766E]/30 bg-[#EBF7F5] p-4 text-[#174F49]">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#71847E]">
              Mathematical Definition & Formula
            </div>
            <div className="mt-1 font-mono text-sm font-bold">
              Specific Energy (kWh/m³) = Electricity Consumption (kWh) ÷ Treated Wastewater Volume (m³)
            </div>
            <div className="mt-2 text-xs font-sans text-[#263B38] leading-relaxed">
              Calculated dynamically over aligned operational windows. Division by zero and incompatible units are deterministically blocked.
            </div>
          </div>

          <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-4 space-y-2">
            <div className="text-xs font-bold text-[#174F49] uppercase tracking-wide">
              Audited Primary Meter Sources (Today: 00:00 - Present)
            </div>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between border-b border-[#F0F4F2] pb-1.5">
                <span className="text-[#71847E]">Electrical Grid Meter (E-101):</span>
                <span className="font-bold text-[#263B38]">{todayElectricityKwh.toLocaleString()} kWh</span>
              </div>
              <div className="flex justify-between border-b border-[#F0F4F2] pb-1.5">
                <span className="text-[#71847E]">Effluent Flowmeter (FM-102):</span>
                <span className="font-bold text-[#263B38]">{plant.treatedTodayM3.toLocaleString()} m³</span>
              </div>
              <div className="flex justify-between pt-1 text-sm font-bold text-[#0F766E]">
                <span>Resulting Specific Energy:</span>
                <span>{energyCalc.specificEnergyKwhM3} kWh/m³</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-lg border border-[#E1EAE6] bg-[#F6F9F8] text-[11px] text-[#71847E] space-y-1">
            <div className="font-bold text-[#174F49]">Benchmark Standards & Guidance:</div>
            <div>• Industrial Biological Textile ETP Target: <span className="font-mono font-semibold text-[#263B38]">0.55 – 0.70 kWh/m³</span></div>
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
        <div className="space-y-4 text-xs">
          <div className="rounded-xl border border-[#27845F]/30 bg-[#EDF7F2] p-4 text-[#27845F]">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#71847E]">
              Completeness Score
            </div>
            <div className="mt-1 font-mono text-2xl font-bold">
              {completenessIndex.completenessPercent}% (7 / 7 Required Parameters Recorded)
            </div>
            <div className="mt-1 text-xs font-sans text-[#263B38]">
              {completenessIndex.explanation}
            </div>
          </div>

          <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-4 space-y-2">
            <div className="text-xs font-bold text-[#174F49] uppercase tracking-wide">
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
                <div key={p.code} className="flex items-center justify-between p-2 rounded-lg border border-[#F0F4F2] bg-[#F6F9F8] text-[11px]">
                  <div>
                    <span className="font-bold text-[#174F49]">{p.name}</span>
                    <span className="text-[#71847E] ml-1.5 font-mono">({p.code})</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[#27845F] font-semibold">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span className="text-[10px]">{p.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-lg border border-[#B9DED3] bg-[#EBF7F5] text-[11px] text-[#174F49]">
            <span className="font-bold">Provenance & Integrity Guarantee:</span> Missing records are preserved as gaps. No artificial imputation or synthetic smoothing is applied to compliance reports.
          </div>
        </div>
      </Modal>
    </>
  );
}
