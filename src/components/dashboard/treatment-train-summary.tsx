import * as React from "react";
import Link from "next/link";
import { TreatmentStage } from "@/types";
import { cn } from "@/lib/utils";
import { ChevronRight, Activity, ArrowRight } from "lucide-react";
import { StatusDot } from "@/components/ui/badge";

interface TreatmentTrainSummaryProps {
  stages: TreatmentStage[];
}

// Structured non-truncated operational dual metrics for each stage
const STAGE_DETAILS: Record<string, { primaryMetric: { label: string; val: string; ok: boolean }; secondaryMetric: { label: string; val: string } }> = {
  "stage-1": {
    primaryMetric: { label: "Inflow Hydraulic Rate", val: "168.4 m³/h", ok: true },
    secondaryMetric: { label: "Raw Effluent pH", val: "10.4 pH" },
  },
  "stage-2": {
    primaryMetric: { label: "PAC Coagulant Dosing", val: "42.5 L/h", ok: true },
    secondaryMetric: { label: "Flash Mixer Speed", val: "120 RPM" },
  },
  "stage-3": {
    primaryMetric: { label: "Sludge Blanket Depth", val: "1.45 m", ok: false },
    secondaryMetric: { label: "Overflow Turbidity", val: "48 NTU" },
  },
  "stage-4": {
    primaryMetric: { label: "Basin B Dissolved Oxygen", val: "1.55 mg/L", ok: false },
    secondaryMetric: { label: "Mixed Liquor (MLSS)", val: "3,850 mg/L" },
  },
  "stage-5": {
    primaryMetric: { label: "Return Sludge Flow (RAS)", val: "85.2 m³/h", ok: true },
    secondaryMetric: { label: "Sludge Volume (SVI)", val: "148 mL/g" },
  },
  "stage-6": {
    primaryMetric: { label: "Final Effluent COD", val: "188.5 mg/L", ok: true },
    secondaryMetric: { label: "DoE Standard Compliance", val: "94.6%" },
  },
};

export function TreatmentTrainSummary({ stages }: TreatmentTrainSummaryProps) {
  return (
    <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-5 shadow-xs select-none">
      {/* Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[var(--workspace-border)] pb-3 mb-4">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wide text-[var(--workspace-ink)] flex items-center gap-2">
            <Activity className="h-4 w-4 text-[var(--workspace-accent)]" />
            Treatment Train Sequence & Stage Telemetry
          </h3>
          <p className="mt-0.5 text-[12px] text-[var(--workspace-muted)] font-sans">
            Continuous multi-stage effluent treatment line monitoring (Train A & B)
          </p>
        </div>
        <Link
          href="/process-map"
          className="text-sm font-semibold text-[var(--workspace-ink)] hover:text-[var(--workspace-accent)] uppercase tracking-wide flex items-center gap-1 transition-colors self-start sm:self-auto"
        >
          <span>Open Full Process Map</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Hydraulic Flow Pipeline Header Indicator */}
      <div className="hidden xl:flex items-center justify-between bg-[var(--workspace-canvas)] border border-[var(--workspace-border)] rounded-lg px-4 py-2 mb-4 text-[12px] font-mono text-[var(--workspace-muted)]">
        <span className="font-bold text-[var(--workspace-ink)]">Hydraulic Stream:</span>
        <div className="flex items-center gap-2">
          <span>Inlet / Equalization</span>
          <ArrowRight className="h-3 w-3 text-[var(--workspace-accent)]" />
          <span>Flocculation</span>
          <ArrowRight className="h-3 w-3 text-[var(--workspace-accent)]" />
          <span>Primary Lamella</span>
          <ArrowRight className="h-3 w-3 text-[var(--workspace-accent)]" />
          <span className="text-[var(--workspace-danger)] font-semibold">Aeration Basins (Alert)</span>
          <ArrowRight className="h-3 w-3 text-[var(--workspace-accent)]" />
          <span>Clarifier / RAS</span>
          <ArrowRight className="h-3 w-3 text-[var(--workspace-accent)]" />
          <span className="text-[var(--workspace-success)] font-semibold">DoE Outfall</span>
        </div>
        <span className="text-[12px] text-[var(--workspace-success)] font-bold bg-[var(--workspace-soft)] px-2 py-0.5 rounded border border-[#C5E6D6]">
          Flow Rate: 168.4 m³/h
        </span>
      </div>

      {/* Responsive Stages Pipeline */}
      <div className="overflow-x-auto pb-1 -mx-0.5 px-0.5">
        <div className="grid grid-cols-6 gap-2.5 min-w-[960px]">
          {stages.map((stage) => {
          const isCritical = stage.status === "critical";
          const isWarning = stage.status === "warning";
          const details = STAGE_DETAILS[stage.id];

          const cardBorder = isCritical
            ? "border border-[#FAD2D2] bg-gradient-to-b from-[var(--workspace-surface)] to-[#FDF8F8] shadow-xs"
            : isWarning
            ? "border border-[#FBEAC9] bg-gradient-to-b from-[var(--workspace-surface)] to-[#FEFCF9] shadow-xs"
            : "border border-[var(--workspace-border)] bg-[var(--workspace-surface)] shadow-xs";

          return (
            <div
              key={stage.id}
              className={cn(
                "relative flex flex-col justify-between rounded-2xl p-4 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md",
                cardBorder
              )}
            >
              {/* Stage Step & Status Dot */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[12px] font-bold uppercase text-[var(--workspace-ink)] bg-[var(--workspace-soft)] border border-[var(--workspace-tint)] px-2 py-0.5 rounded font-mono">
                    STAGE 0{stage.stepNumber}
                  </span>
                  <StatusDot status={stage.status} pulse={isCritical} />
                </div>

                {/* Stage Name */}
                <h4 className="text-sm font-bold text-[var(--workspace-text)] leading-tight min-h-[32px] flex items-center">
                  {stage.name}
                </h4>

                {/* Structured Key Readout Box (No truncation!) */}
                <div className="mt-2.5 rounded-lg bg-[var(--workspace-canvas)] p-2.5 border border-[var(--workspace-border)] space-y-1.5">
                  <div>
                    <div className="text-[12px] uppercase tracking-wider text-[var(--workspace-muted)] font-mono">
                      {details?.primaryMetric.label || stage.keyMetricLabel}
                    </div>
                    <div
                      className={cn(
                        "text-sm font-bold font-mono mt-0.5",
                        isCritical
                          ? "text-[var(--workspace-danger)]"
                          : isWarning
                          ? "text-[var(--workspace-warning)]"
                          : "text-[var(--workspace-ink)]"
                      )}
                    >
                      {details?.primaryMetric.val || stage.keyMetricValue}
                    </div>
                  </div>

                  {details && (
                    <div className="pt-1 border-t border-[var(--workspace-border)]/70">
                      <div className="text-[12px] uppercase tracking-wider text-[var(--workspace-muted)] font-mono">
                        {details.secondaryMetric.label}
                      </div>
                      <div className="text-sm font-semibold font-mono text-[var(--workspace-text)] mt-0.5">
                        {details.secondaryMetric.val}
                      </div>
                    </div>
                  )}
                </div>

                {/* Status Message */}
                <p className="mt-2 text-[12px] text-[var(--workspace-muted)] font-sans leading-tight">
                  {stage.statusMessage}
                </p>
              </div>

              {/* Card Bottom: Retention Time & Sensor Count */}
              <div className="mt-3 flex items-center justify-between border-t border-[var(--workspace-border)] pt-2 text-[12px] font-mono text-[var(--workspace-muted)]">
                <span>HRT: {stage.retentionTimeHours}h</span>
                <span>
                  Probes:{" "}
                  <span className="text-[var(--workspace-text)] font-bold">
                    {stage.activeSensors}/{stage.totalSensors}
                  </span>
                </span>
              </div>
            </div>
          );
        })}
        </div>
      </div>
    </div>
  );
}
