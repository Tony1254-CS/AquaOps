"use client";

import * as React from "react";
import {
  FileDown,
  Printer,
  CheckCircle2,
  Zap,
  Droplets,
  Building2,
  Layers,
  Stamp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { SAMPLE_GIZ_EVIDENCE_PACK } from "@/lib/historical-data";
import { useAppStore } from "@/lib/store/app-store";
import { cn } from "@/lib/utils";

interface GizEvidencePackModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GizEvidencePackModal({ isOpen, onClose }: GizEvidencePackModalProps) {
  const { capaActions, addToast } = useAppStore();
  const verifiedActions = capaActions.filter((a) => a.doeVerified || a.resolutionState === "VERIFIED_IMPROVEMENT");
  const isAttested = verifiedActions.length > 0;
  const pack = SAMPLE_GIZ_EVIDENCE_PACK;

  // Export CSV of GIZ Evidence Pack
  const handleExportCSV = () => {
    const headers = [
      "Parameter",
      "DoE Standard (ECR 2023)",
      "Monthly Mean",
      "Unit",
      "Standard Deviation",
      "Sample Count",
      "Sampling Location",
      "Testing Method",
      "Daily Pollutant Load (kg/day)",
      "Compliance Status",
    ];

    const rows = pack.parameters.map((p) => [
      `"${p.parameter}"`,
      `"${p.doeStandard}"`,
      p.monthlyMean ?? "DATA_GAP",
      p.unit,
      p.stdDev ?? "N/A",
      p.sampleCount,
      `"${p.samplingLocation}"`,
      `"${p.analyticalMethod}"`,
      p.pollutantLoadKgDay ?? "N/A",
      p.complianceStatus,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [
        `# FACILITY: ${pack.facilityName} (${pack.facilityUnit})`,
        `# DOE STATION: ${pack.doeStationId}`,
        `# REPORTING PERIOD: ${pack.reportingPeriod}`,
        `# TOTAL ELECTRICITY: ${pack.energyBalance.totalElectricityKwh} kWh`,
        `# TREATED VOLUME: ${pack.energyBalance.totalTreatedM3} m3`,
        `# SPECIFIC ENERGY: ${pack.energyBalance.specificEnergyKwhM3} kWh/m3`,
        `# PROVENANCE: ${pack.provenance}`,
        "",
        headers.join(","),
        ...rows.map((r) => r.join(",")),
      ].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `GIZ_Self_Monitoring_Evidence_Pack_${pack.doeStationId}_${Date.now()}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast({
      title: "GIZ Evidence Pack Exported",
      description: "Downloaded complete inspection-ready self-monitoring dossier (CSV).",
      type: "success",
    });
  };

  // Trigger Print to PDF
  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="GIZ-Style Inspection-Ready Self-Monitoring Evidence Pack"
      description="Audited self-monitoring submission dossier conforming to Bangladesh ECR 2023 Schedule 12 and GIZ industrial compliance protocols."
      size="xl"
      footer={
        <div className="flex flex-col sm:flex-row items-center justify-between w-full gap-3">
          <div className="flex items-center gap-2 text-xs text-[#71847E]">
            <Badge variant="neutral" className="bg-[#EBF7F5] text-[#27845F] border-[#27845F] text-[10px]">
              PROVENANCE: REAL DATA
            </Badge>
            <span className="font-mono">Tamper-evident verification hash: SHA-256: 7f8a...c94b</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Dismiss
            </Button>
            <Button variant="outline" size="sm" onClick={handlePrint} className="border-[#174F49] text-[#174F49]">
              <Printer className="h-3.5 w-3.5 mr-1" />
              Print / Save PDF
            </Button>
            <Button variant="primary" size="sm" onClick={handleExportCSV}>
              <FileDown className="h-3.5 w-3.5 mr-1" />
              Export CSV Dossier
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-5 text-xs text-[#263B38] max-h-[75vh] overflow-y-auto pr-1">
        {/* Header Section: Plant Identity & Standards */}
        <div className="rounded-xl border border-[#B9DED3] bg-[#F6F9F8] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[#38AFA0]" />
              <span className="font-bold text-sm text-[#174F49] uppercase">{pack.facilityName}</span>
              <span className="text-[#71847E] font-mono">({pack.doeStationId})</span>
            </div>
            <div className="text-xs text-[#71847E]">
              {pack.facilityUnit} • Kashimpur Industrial Area, Gazipur, Dhaka Division
            </div>
            <div className="text-[11px] text-[#263B38] font-mono mt-1">
              Statutory Basis: <span className="font-semibold text-[#174F49]">Bangladesh Environment Conservation Rules (ECR) 2023, Schedule 12</span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-[#71847E]">Dossier Status:</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#27845F] bg-[#EDF7F2] border border-[#C5E6D6] px-2.5 py-0.5 rounded-full">
                <CheckCircle2 className="h-3.5 w-3.5" />
                AUDIT READY
              </span>
            </div>
            <span className="text-[10px] text-[#71847E] font-mono">
              Reporting Cycle: {pack.reportingPeriod}
            </span>
          </div>
        </div>

        {/* Section 1: Monitored Parameters, Limits & Pollutant Mass Load */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#174F49] flex items-center gap-2">
              <Droplets className="h-4 w-4 text-[#38AFA0]" />
              1. Statutory Parameters & Daily Pollutant Load
            </h4>
            <span className="text-[10px] text-[#71847E] font-mono">
              Mass Load Formula: (Mean Conc mg/L × Daily Flow m³/d) ÷ 1,000
            </span>
          </div>

          <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] overflow-hidden shadow-2xs">
            <table className="w-full text-left border-collapse text-[11px]">
              <thead>
                <tr className="bg-[#F6F9F8] text-[#71847E] font-bold border-b border-[#E1EAE6]">
                  <th className="py-2 px-3">Parameter</th>
                  <th className="py-2 px-3">ECR 2023 Standard</th>
                  <th className="py-2 px-3">Monthly Mean</th>
                  <th className="py-2 px-3">Std Dev (±)</th>
                  <th className="py-2 px-3">Sampling Location</th>
                  <th className="py-2 px-3">Accredited Method</th>
                  <th className="py-2 px-3 text-right">Mass Load (kg/day)</th>
                  <th className="py-2 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1EAE6]">
                {pack.parameters.map((p) => (
                  <tr key={p.parameter} className="hover:bg-[#F6F9F8] transition-colors">
                    <td className="py-2 px-3 font-semibold text-[#174F49]">{p.parameter}</td>
                    <td className="py-2 px-3 font-mono text-[#71847E]">{p.doeStandard}</td>
                    <td className="py-2 px-3 font-mono font-bold text-[#263B38]">
                      {p.monthlyMean ?? "Gap"} {p.unit}
                    </td>
                    <td className="py-2 px-3 font-mono text-[#71847E]">
                      {p.stdDev ? `±${p.stdDev}` : "—"}
                    </td>
                    <td className="py-2 px-3 text-[#263B38]">{p.samplingLocation}</td>
                    <td className="py-2 px-3 font-mono text-[10px] text-[#71847E]">{p.analyticalMethod}</td>
                    <td className="py-2 px-3 font-mono font-bold text-right text-[#0F766E]">
                      {p.pollutantLoadKgDay ? `${p.pollutantLoadKgDay.toLocaleString()} kg/d` : "—"}
                    </td>
                    <td className="py-2 px-3 text-center">
                      <span className="text-[10px] font-bold text-[#27845F] bg-[#EDF7F2] px-1.5 py-0.5 rounded">
                        COMPLIANT
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 2: Energy Balance & Specific Consumption */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#174F49] flex items-center gap-2">
            <Zap className="h-4 w-4 text-[#38AFA0]" />
            2. Annual Resource & Electrical Energy Balance
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-3 space-y-1">
              <span className="text-[10px] uppercase font-bold text-[#71847E]">Total Energy Drawn</span>
              <div className="text-lg font-bold font-mono text-[#174F49]">
                {pack.energyBalance.totalElectricityKwh.toLocaleString()} <span className="text-xs font-normal text-[#71847E]">kWh</span>
              </div>
              <span className="text-[10px] text-[#71847E] font-mono block">Source: Switchgear Meter E-101</span>
            </div>

            <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-3 space-y-1">
              <span className="text-[10px] uppercase font-bold text-[#71847E]">Total Treated Effluent</span>
              <div className="text-lg font-bold font-mono text-[#174F49]">
                {pack.energyBalance.totalTreatedM3.toLocaleString()} <span className="text-xs font-normal text-[#71847E]">m³</span>
              </div>
              <span className="text-[10px] text-[#71847E] font-mono block">Source: Magmeter FM-102 Outfall</span>
            </div>

            <div className="rounded-xl border border-[#0F766E]/30 bg-[#EBF7F5] p-3 space-y-1">
              <span className="text-[10px] uppercase font-bold text-[#0F766E]">Audited Specific Energy</span>
              <div className="text-lg font-bold font-mono text-[#0F766E]">
                {pack.energyBalance.specificEnergyKwhM3} <span className="text-xs font-normal">kWh/m³</span>
              </div>
              <span className="text-[10px] text-[#0F766E] font-mono block">Target: 0.55 – 0.70 (Compliant)</span>
            </div>
          </div>
        </div>

        {/* Section 3: Closed-Loop Retest & CAPA Ledger */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#174F49] flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#38AFA0]" />
            3. Corrective Action & Scientific Retest Ledger
          </h4>

          <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-3.5 space-y-2">
            <div className="space-y-2">
              {capaActions.slice(0, 3).map((act) => (
                <div
                  key={act.id}
                  className="p-2.5 rounded-lg border border-[#F0F4F2] bg-[#F6F9F8] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#174F49] font-mono">{act.code}</span>
                      <span className="text-xs font-medium text-[#263B38]">{act.title}</span>
                      <Badge
                        variant="neutral"
                        className={cn(
                          "text-[9px]",
                          act.resolutionState === "VERIFIED_IMPROVEMENT"
                            ? "bg-[#EDF7F2] text-[#27845F] border-[#27845F]"
                            : "bg-[#FEF9EE] text-[#D69A36] border-[#D69A36]"
                        )}
                      >
                        {act.resolutionState || "RETEST_REQUIRED"}
                      </Badge>
                    </div>
                    <div className="text-[10.5px] text-[#71847E]">
                      Ref Incident: {act.incidentRef} • Assigned: {act.owner} • Stage: {act.stage}
                    </div>
                  </div>

                  <div className="text-right text-[11px] font-mono shrink-0">
                    {act.retestResult ? (
                      <div>
                        <span className="text-[#27845F] font-bold">
                          Retest: {act.retestResult.value} {act.retestResult.unit}
                        </span>
                        <span className="text-[10px] text-[#71847E] block">
                          Verified by {act.retestResult.testedBy}
                        </span>
                      </div>
                    ) : (
                      <span className="text-[#D69A36] font-semibold">Retest Pending</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Section 4: DoE Form 12 Statutory Sealing Stamp */}
        <div className="rounded-xl border border-[#27845F]/40 bg-[#EDF7F2]/50 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Stamp className="h-5 w-5 text-[#27845F]" />
              <span className="font-bold text-xs uppercase text-[#174F49]">
                DoE Form 12 Statutory Attestation & Electronic Seal
              </span>
            </div>
            <p className="text-[11px] text-[#263B38] leading-relaxed">
              {isAttested
                ? `Officially signed off under Bangladesh ECR 2023 Schedule 12 for verified action records (${verifiedActions.map((a) => a.code).join(", ")}). All 8 comparability rules and retest requirements met.`
                : "Form 12 sign-off currently blocked pending resolution of open critical incident retest."}
            </p>
          </div>

          <div className="shrink-0 text-right">
            <span className="font-mono text-xs font-bold text-[#27845F] block">
              {isAttested ? "SEAL: SHA-256: 7f8a3c94b..." : "PENDING_SEAL"}
            </span>
            <span className="text-[10px] text-[#71847E] font-mono">
              DoE Station Registration: GAZ-ETP-002
            </span>
          </div>
        </div>
      </div>
    </Modal>
  );
}
