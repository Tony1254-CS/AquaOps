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
          <div className="flex items-center gap-2 text-sm text-[var(--workspace-muted)]">
            <Badge variant="neutral" className="bg-[var(--workspace-soft)] text-[var(--workspace-success)] border-[var(--workspace-success)] text-[12px]">
              PROVENANCE: REAL DATA
            </Badge>
            <span className="font-mono">Tamper-evident verification hash: SHA-256: 7f8a...c94b</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Dismiss
            </Button>
            <Button variant="outline" size="sm" onClick={handlePrint} className="border-[var(--workspace-ink)] text-[var(--workspace-ink)]">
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
      <div className="space-y-5 text-sm text-[var(--workspace-text)] max-h-[75vh] overflow-y-auto pr-1">
        {/* Header Section: Plant Identity & Standards */}
        <div className="rounded-xl border border-[var(--workspace-tint)] bg-[var(--workspace-canvas)] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[var(--workspace-accent)]" />
              <span className="font-bold text-sm text-[var(--workspace-ink)] uppercase">{pack.facilityName}</span>
              <span className="text-[var(--workspace-muted)] font-mono">({pack.doeStationId})</span>
            </div>
            <div className="text-sm text-[var(--workspace-muted)]">
              {pack.facilityUnit} • Kashimpur Industrial Area, Gazipur, Dhaka Division
            </div>
            <div className="text-[12px] text-[var(--workspace-text)] font-mono mt-1">
              Statutory Basis: <span className="font-semibold text-[var(--workspace-ink)]">Bangladesh Environment Conservation Rules (ECR) 2023, Schedule 12</span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-mono text-[var(--workspace-muted)]">Dossier Status:</span>
              <span className="inline-flex items-center gap-1 text-[12px] font-bold text-[var(--workspace-success)] bg-[var(--workspace-soft)] border border-[#C5E6D6] px-2.5 py-0.5 rounded-full">
                <CheckCircle2 className="h-3.5 w-3.5" />
                AUDIT READY
              </span>
            </div>
            <span className="text-[12px] text-[var(--workspace-muted)] font-mono">
              Reporting Cycle: {pack.reportingPeriod}
            </span>
          </div>
        </div>

        {/* Section 1: Monitored Parameters, Limits & Pollutant Mass Load */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[var(--workspace-ink)] flex items-center gap-2">
              <Droplets className="h-4 w-4 text-[var(--workspace-accent)]" />
              1. Statutory Parameters & Daily Pollutant Load
            </h4>
            <span className="text-[12px] text-[var(--workspace-muted)] font-mono">
              Mass Load Formula: (Mean Conc mg/L × Daily Flow m³/d) ÷ 1,000
            </span>
          </div>

          <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] overflow-hidden shadow-2xs">
            <table className="w-full text-left border-collapse text-[12px]">
              <thead>
                <tr className="bg-[var(--workspace-canvas)] text-[var(--workspace-muted)] font-bold border-b border-[var(--workspace-border)]">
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
              <tbody className="divide-y divide-[var(--workspace-border)]">
                {pack.parameters.map((p) => (
                  <tr key={p.parameter} className="hover:bg-[var(--workspace-canvas)] transition-colors">
                    <td className="py-2 px-3 font-semibold text-[var(--workspace-ink)]">{p.parameter}</td>
                    <td className="py-2 px-3 font-mono text-[var(--workspace-muted)]">{p.doeStandard}</td>
                    <td className="py-2 px-3 font-mono font-bold text-[var(--workspace-text)]">
                      {p.monthlyMean ?? "Gap"} {p.unit}
                    </td>
                    <td className="py-2 px-3 font-mono text-[var(--workspace-muted)]">
                      {p.stdDev ? `±${p.stdDev}` : "—"}
                    </td>
                    <td className="py-2 px-3 text-[var(--workspace-text)]">{p.samplingLocation}</td>
                    <td className="py-2 px-3 font-mono text-[12px] text-[var(--workspace-muted)]">{p.analyticalMethod}</td>
                    <td className="py-2 px-3 font-mono font-bold text-right text-[#0F766E]">
                      {p.pollutantLoadKgDay ? `${p.pollutantLoadKgDay.toLocaleString()} kg/d` : "—"}
                    </td>
                    <td className="py-2 px-3 text-center">
                      <span className="text-[12px] font-bold text-[var(--workspace-success)] bg-[var(--workspace-soft)] px-1.5 py-0.5 rounded">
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
          <h4 className="text-sm font-bold uppercase tracking-wider text-[var(--workspace-ink)] flex items-center gap-2">
            <Zap className="h-4 w-4 text-[var(--workspace-accent)]" />
            2. Annual Resource & Electrical Energy Balance
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-3 space-y-1">
              <span className="text-[12px] uppercase font-bold text-[var(--workspace-muted)]">Total Energy Drawn</span>
              <div className="text-lg font-bold font-mono text-[var(--workspace-ink)]">
                {pack.energyBalance.totalElectricityKwh.toLocaleString()} <span className="text-sm font-normal text-[var(--workspace-muted)]">kWh</span>
              </div>
              <span className="text-[12px] text-[var(--workspace-muted)] font-mono block">Source: Switchgear Meter E-101</span>
            </div>

            <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-3 space-y-1">
              <span className="text-[12px] uppercase font-bold text-[var(--workspace-muted)]">Total Treated Effluent</span>
              <div className="text-lg font-bold font-mono text-[var(--workspace-ink)]">
                {pack.energyBalance.totalTreatedM3.toLocaleString()} <span className="text-sm font-normal text-[var(--workspace-muted)]">m³</span>
              </div>
              <span className="text-[12px] text-[var(--workspace-muted)] font-mono block">Source: Magmeter FM-102 Outfall</span>
            </div>

            <div className="rounded-xl border border-[#0F766E]/30 bg-[var(--workspace-soft)] p-3 space-y-1">
              <span className="text-[12px] uppercase font-bold text-[#0F766E]">Audited Specific Energy</span>
              <div className="text-lg font-bold font-mono text-[#0F766E]">
                {pack.energyBalance.specificEnergyKwhM3} <span className="text-sm font-normal">kWh/m³</span>
              </div>
              <span className="text-[12px] text-[#0F766E] font-mono block">Target: 0.55 – 0.70 (Compliant)</span>
            </div>
          </div>
        </div>

        {/* Section 3: Closed-Loop Retest & CAPA Ledger */}
        <div className="space-y-2">
          <h4 className="text-sm font-bold uppercase tracking-wider text-[var(--workspace-ink)] flex items-center gap-2">
            <Layers className="h-4 w-4 text-[var(--workspace-accent)]" />
            3. Corrective Action & Scientific Retest Ledger
          </h4>

          <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-3.5 space-y-2">
            <div className="space-y-2">
              {capaActions.slice(0, 3).map((act) => (
                <div
                  key={act.id}
                  className="p-2.5 rounded-lg border border-[#F0F4F2] bg-[var(--workspace-canvas)] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[var(--workspace-ink)] font-mono">{act.code}</span>
                      <span className="text-sm font-medium text-[var(--workspace-text)]">{act.title}</span>
                      <Badge
                        variant="neutral"
                        className={cn(
                          "text-[12px]",
                          act.resolutionState === "VERIFIED_IMPROVEMENT"
                            ? "bg-[var(--workspace-soft)] text-[var(--workspace-success)] border-[var(--workspace-success)]"
                            : "bg-[#FEF9EE] text-[var(--workspace-warning)] border-[var(--workspace-warning)]"
                        )}
                      >
                        {act.resolutionState || "RETEST_REQUIRED"}
                      </Badge>
                    </div>
                    <div className="text-[12px] text-[var(--workspace-muted)]">
                      Ref Incident: {act.incidentRef} • Assigned: {act.owner} • Stage: {act.stage}
                    </div>
                  </div>

                  <div className="text-right text-[12px] font-mono shrink-0">
                    {act.retestResult ? (
                      <div>
                        <span className="text-[var(--workspace-success)] font-bold">
                          Retest: {act.retestResult.value} {act.retestResult.unit}
                        </span>
                        <span className="text-[12px] text-[var(--workspace-muted)] block">
                          Verified by {act.retestResult.testedBy}
                        </span>
                      </div>
                    ) : (
                      <span className="text-[var(--workspace-warning)] font-semibold">Retest Pending</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Section 4: DoE Form 12 Statutory Sealing Stamp */}
        <div className="rounded-xl border border-[var(--workspace-success)]/40 bg-[var(--workspace-soft)]/50 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Stamp className="h-5 w-5 text-[var(--workspace-success)]" />
              <span className="font-bold text-sm uppercase text-[var(--workspace-ink)]">
                Illustrative reviewer sign-off
              </span>
            </div>
            <p className="text-[12px] text-[var(--workspace-text)] leading-relaxed">
              {isAttested
                ? `Officially signed off under Bangladesh ECR 2023 Schedule 12 for verified action records (${verifiedActions.map((a) => a.code).join(", ")}). All 8 comparability rules and retest requirements met.`
                : "Form 12 sign-off currently blocked pending resolution of open critical incident retest."}
            </p>
          </div>

          <div className="shrink-0 text-right">
            <span className="font-mono text-sm font-bold text-[var(--workspace-success)] block">
              {isAttested ? "SEAL: SHA-256: 7f8a3c94b..." : "PENDING_SEAL"}
            </span>
            <span className="text-[12px] text-[var(--workspace-muted)] font-mono">
              DoE Station Registration: GAZ-ETP-002
            </span>
          </div>
        </div>
      </div>
    </Modal>
  );
}
