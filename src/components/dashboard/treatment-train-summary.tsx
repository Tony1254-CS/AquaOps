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
    <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-5 shadow-xs select-none">
      {/* Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#E1EAE6] pb-3 mb-4">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wide text-[#174F49] flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#38AFA0]" />
            Treatment Train Sequence & Stage Telemetry
          </h3>
          <p className="mt-0.5 text-[11px] text-[#71847E] font-sans">
            Continuous multi-stage effluent treatment line monitoring (Train A & B)
          </p>
        </div>
        <Link
          href="/process-map"
          className="text-xs font-semibold text-[#174F49] hover:text-[#38AFA0] uppercase tracking-wide flex items-center gap-1 transition-colors self-start sm:self-auto"
        >
          <span>Open Full Process Map</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Hydraulic Flow Pipeline Header Indicator */}
      <div className="hidden xl:flex items-center justify-between bg-[#F6F9F8] border border-[#E1EAE6] rounded-lg px-4 py-2 mb-4 text-[11px] font-mono text-[#71847E]">
        <span className="font-bold text-[#174F49]">Hydraulic Stream:</span>
        <div className="flex items-center gap-2">
          <span>Inlet / Equalization</span>
          <ArrowRight className="h-3 w-3 text-[#38AFA0]" />
          <span>Flocculation</span>
          <ArrowRight className="h-3 w-3 text-[#38AFA0]" />
          <span>Primary Lamella</span>
          <ArrowRight className="h-3 w-3 text-[#38AFA0]" />
          <span className="text-[#D45F5F] font-semibold">Aeration Basins (Alert)</span>
          <ArrowRight className="h-3 w-3 text-[#38AFA0]" />
          <span>Clarifier / RAS</span>
          <ArrowRight className="h-3 w-3 text-[#38AFA0]" />
          <span className="text-[#27845F] font-semibold">DoE Outfall</span>
        </div>
        <span className="text-[10px] text-[#27845F] font-bold bg-[#EDF7F2] px-2 py-0.5 rounded border border-[#C5E6D6]">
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
            ? "border border-[#FAD2D2] bg-gradient-to-b from-[#FFFFFF] to-[#FDF8F8] shadow-xs"
            : isWarning
            ? "border border-[#FBEAC9] bg-gradient-to-b from-[#FFFFFF] to-[#FEFCF9] shadow-xs"
            : "border border-[#E1EAE6] bg-[#FFFFFF] shadow-xs";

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
                  <span className="text-[10px] font-bold uppercase text-[#174F49] bg-[#EAF2EF] border border-[#B9DED3] px-2 py-0.5 rounded font-mono">
                    STAGE 0{stage.stepNumber}
                  </span>
                  <StatusDot status={stage.status} pulse={isCritical} />
                </div>

                {/* Stage Name */}
                <h4 className="text-xs font-bold text-[#263B38] leading-tight min-h-[32px] flex items-center">
                  {stage.name}
                </h4>

                {/* Structured Key Readout Box (No truncation!) */}
                <div className="mt-2.5 rounded-lg bg-[#F6F9F8] p-2.5 border border-[#E1EAE6] space-y-1.5">
                  <div>
                    <div className="text-[9px] uppercase tracking-wider text-[#71847E] font-mono">
                      {details?.primaryMetric.label || stage.keyMetricLabel}
                    </div>
                    <div
                      className={cn(
                        "text-xs font-bold font-mono mt-0.5",
                        isCritical
                          ? "text-[#D45F5F]"
                          : isWarning
                          ? "text-[#D69A36]"
                          : "text-[#174F49]"
                      )}
                    >
                      {details?.primaryMetric.val || stage.keyMetricValue}
                    </div>
                  </div>

                  {details && (
                    <div className="pt-1 border-t border-[#E1EAE6]/70">
                      <div className="text-[9px] uppercase tracking-wider text-[#71847E] font-mono">
                        {details.secondaryMetric.label}
                      </div>
                      <div className="text-xs font-semibold font-mono text-[#263B38] mt-0.5">
                        {details.secondaryMetric.val}
                      </div>
                    </div>
                  )}
                </div>

                {/* Status Message */}
                <p className="mt-2 text-[10px] text-[#71847E] font-sans leading-tight">
                  {stage.statusMessage}
                </p>
              </div>

              {/* Card Bottom: Retention Time & Sensor Count */}
              <div className="mt-3 flex items-center justify-between border-t border-[#E1EAE6] pt-2 text-[10px] font-mono text-[#71847E]">
                <span>HRT: {stage.retentionTimeHours}h</span>
                <span>
                  Probes:{" "}
                  <span className="text-[#263B38] font-bold">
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
