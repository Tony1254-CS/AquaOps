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

export function PlantOverview() {
  const { plant, addToast } = useAppStore();
  const [isComplianceOpen, setIsComplianceOpen] = React.useState(false);
  const [isDiagnosticsOpen, setIsDiagnosticsOpen] = React.useState(false);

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
                {plant.name}
              </span>
              <span className="text-[#E1EAE6]">•</span>
              <span className="text-xs font-medium text-[#263B38]">
                {plant.unit}
              </span>
              <span className="text-[#E1EAE6]">•</span>
              <span className="flex items-center gap-1 text-[11px] text-[#71847E]">
                <MapPin className="h-3 w-3 text-[#71847E]" />
                {plant.location}
              </span>
            </div>

            <p className="mt-1.5 text-xs text-[#71847E] font-sans">
              Operational Mode:{" "}
              <span className="text-[#263B38] font-medium">
                {plant.operationalMode}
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

        {/* KPI Stats Grid */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Discharge Compliance Rate */}
          <div className="rounded-2xl border border-[#E1EAE6] bg-[#FFFFFF] p-4 shadow-xs hover:shadow-sm transition-all">
            <div className="flex items-center justify-between text-[#71847E] text-xs">
              <span className="font-medium">DoE Compliance Index</span>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EDF7F2] text-[#27845F]">
                <ShieldCheck className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-[#27845F]">
                {plant.dischargeComplianceRate}%
              </span>
              <span className="text-[10px] text-[#27845F] bg-[#EDF7F2] px-2 py-0.5 rounded-full font-mono font-bold">
                Compliant
              </span>
            </div>
            <div className="mt-3 h-2 w-full bg-[#EAF2EF] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#27845F] rounded-full transition-all duration-500"
                style={{ width: `${plant.dischargeComplianceRate}%` }}
              />
            </div>
            <div className="mt-2 text-[10px] text-[#71847E] font-mono flex justify-between">
              <span>Target: ≥ 95.0%</span>
              <span className="text-[#27845F]">Passed</span>
            </div>
          </div>

          {/* Current Inflow Rate */}
          <div className="rounded-2xl border border-[#E1EAE6] bg-[#FFFFFF] p-4 shadow-xs hover:shadow-sm transition-all">
            <div className="flex items-center justify-between text-[#71847E] text-xs">
              <span className="font-medium">Current Flow Rate</span>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EFF6FA] text-[#438BB5]">
                <Gauge className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-2xl font-bold font-mono text-[#263B38]">
                {plant.currentFlowRateM3Hr}
              </span>
              <span className="text-xs text-[#71847E] font-mono">m³/h</span>
            </div>
            <div className="mt-3 h-2 w-full bg-[#EAF2EF] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#438BB5] rounded-full transition-all duration-500"
                style={{ width: `${(plant.currentFlowRateM3Hr / 200) * 100}%` }}
              />
            </div>
            <div className="mt-2 text-[10px] text-[#71847E] font-mono flex justify-between">
              <span>Load: 81% of peak</span>
              <span>Nominal: 160</span>
            </div>
          </div>

          {/* Volume Treated Today */}
          <div className="rounded-2xl border border-[#E1EAE6] bg-[#FFFFFF] p-4 shadow-xs hover:shadow-sm transition-all">
            <div className="flex items-center justify-between text-[#71847E] text-xs">
              <span className="font-medium">Treated Volume Today</span>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EAF2EF] text-[#174F49]">
                <Droplets className="h-4 w-4 text-[#38AFA0]" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-2xl font-bold font-mono text-[#263B38]">
                {formatNumber(plant.treatedTodayM3, 0)}
              </span>
              <span className="text-xs text-[#71847E] font-mono">m³</span>
            </div>
            <div className="mt-3 h-2 w-full bg-[#EAF2EF] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#38AFA0] rounded-full transition-all duration-500"
                style={{ width: `${(plant.treatedTodayM3 / plant.designCapacityM3Day) * 100}%` }}
              />
            </div>
            <div className="mt-2 text-[10px] text-[#71847E] font-mono flex justify-between">
              <span>Capacity: {formatNumber(plant.designCapacityM3Day, 0)} m³/d</span>
              <span className="text-[#174F49] font-medium">Active</span>
            </div>
          </div>

          {/* Active Alarms / Breaches */}
          <div className="rounded-2xl border border-[#E1EAE6] bg-[#FFFFFF] p-4 shadow-xs hover:shadow-sm transition-all">
            <div className="flex items-center justify-between text-[#71847E] text-xs">
              <span className="font-medium">Active Incidents</span>
              <div className={cn(
                "flex h-8 w-8 items-center justify-center rounded-xl",
                plant.activeIncidentsCount > 0 ? "bg-[#FEF9EE] text-[#D69A36]" : "bg-[#EDF7F2] text-[#27845F]"
              )}>
                <AlertTriangle className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className={cn(
                "text-2xl font-bold font-mono",
                plant.activeIncidentsCount > 0 ? "text-[#D69A36]" : "text-[#27845F]"
              )}>
                {plant.activeIncidentsCount}
              </span>
              <span className={cn(
                "text-[10px] font-mono font-bold px-2 py-0.5 rounded-full",
                plant.activeIncidentsCount > 0 ? "bg-[#FDF2F2] text-[#D45F5F]" : "bg-[#EDF7F2] text-[#27845F]"
              )}>
                {plant.activeIncidentsCount > 0 ? "Under Containment" : "Zero Alerts"}
              </span>
            </div>
            <div className="mt-3 h-2 w-full bg-[#EAF2EF] rounded-full overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  plant.activeIncidentsCount > 0 ? "bg-[#D69A36] w-[40%]" : "bg-[#27845F] w-[0%]"
                )}
              />
            </div>
            <div className="mt-2 text-[10px] text-[#71847E] font-mono flex justify-between">
              <span>Station: Under Triage</span>
              <span className={plant.activeIncidentsCount > 0 ? "text-[#D69A36]" : "text-[#27845F]"}>
                {plant.activeIncidentsCount > 0 ? "Active Breaches" : "Clear"}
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
    </>
  );
}
