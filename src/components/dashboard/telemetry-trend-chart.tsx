"use client";

import * as React from "react";
import { TelemetryPoint } from "@/types";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { TrendingUp, Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface TelemetryTrendChartProps {
  data: TelemetryPoint[];
}

interface MetricConfig {
  name: string;
  unit: string;
  color: string;
  limitLine: number;
  limitLabel: string;
  yDomain: [number, number];
  currentVal: string;
  warningLevel: number;
}

const METRIC_CONFIGS: Record<"cod" | "tss" | "ph", MetricConfig> = {
  cod: {
    name: "Chemical Oxygen Demand (COD)",
    unit: "mg/L",
    color: "var(--workspace-ink)",
    limitLine: 200,
    limitLabel: "DoE Statutory Limit (200 mg/L)",
    yDomain: [120, 220],
    currentVal: "188.5 mg/L",
    warningLevel: 180,
  },
  tss: {
    name: "Total Suspended Solids (TSS)",
    unit: "mg/L",
    color: "var(--workspace-accent)",
    limitLine: 100,
    limitLabel: "DoE Statutory Limit (100 mg/L)",
    yDomain: [40, 120],
    currentVal: "68.0 mg/L",
    warningLevel: 85,
  },
  ph: {
    name: "Effluent Discharge pH",
    unit: "pH",
    color: "var(--workspace-success)",
    limitLine: 8.5,
    limitLabel: "DoE Max (8.5 pH)",
    yDomain: [5.5, 9.5],
    currentVal: "7.42 pH",
    warningLevel: 8.0,
  },
};

type TooltipValue = number | string | readonly (string | number)[];

interface CustomTooltipProps {
  active?: boolean;
  payload?: readonly { value?: TooltipValue; payload?: unknown }[];
  label?: string | number;
  config: MetricConfig;
}

function ChartTooltip({ active, payload, config }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    const point = payload[0].payload as TelemetryPoint;
    const rawVal = payload[0].value;
    const displayVal = Array.isArray(rawVal) ? rawVal.join(", ") : rawVal;

    return (
      <div className="rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-3 shadow-lg text-sm select-none">
        <div className="text-[12px] font-semibold text-[var(--workspace-ink)] mb-1 border-b border-[var(--workspace-border)] pb-1">
          Timestamp: {point.time} BST
        </div>
        <div className="space-y-1 font-mono text-[12px]">
          <div className="flex justify-between gap-4">
            <span className="text-[var(--workspace-muted)]">{config.name}:</span>
            <span className="text-[var(--workspace-text)] font-bold">
              {displayVal} {config.unit}
            </span>
          </div>
          <div className="flex justify-between gap-4 text-[var(--workspace-muted)]">
            <span>DoE Standard Limit:</span>
            <span className="text-[var(--workspace-warning)] font-semibold">
              {config.limitLine} {config.unit}
            </span>
          </div>
          <div className="flex justify-between gap-4 text-[var(--workspace-muted)] pt-1 border-t border-[var(--workspace-border)]">
            <span>Inflow Rate:</span>
            <span className="text-[var(--workspace-text)]">{point.flowRate} m³/h</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
}

export function TelemetryTrendChart({ data }: TelemetryTrendChartProps) {
  const [activeMetric, setActiveMetric] = React.useState<"cod" | "tss" | "ph">("cod");
  const currentConfig = METRIC_CONFIGS[activeMetric];

  return (
    <div className="rounded-2xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-5 shadow-xs select-none overflow-hidden">
      {/* Chart Header & Metric Switcher Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[var(--workspace-border)] pb-4 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[var(--workspace-accent)]" />
            <h3 className="text-sm font-bold uppercase tracking-wide text-[var(--workspace-ink)]">
              24-Hour Effluent Compliance Trajectory
            </h3>
          </div>
          <p className="mt-0.5 text-[12px] text-[var(--workspace-muted)] font-sans">
            Continuous online sensor trend compared against Bangladesh DoE ECR 2023 schedule standards
          </p>
        </div>

        {/* Metric Selector Buttons & Export */}
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-canvas)] p-0.5 text-sm">
            <button
              onClick={() => setActiveMetric("cod")}
              className={cn(
                "rounded-md px-2.5 py-1 text-sm font-medium transition-colors",
                activeMetric === "cod"
                  ? "bg-[var(--workspace-surface)] text-[var(--workspace-ink)] shadow-xs font-semibold"
                  : "text-[var(--workspace-muted)] hover:text-[var(--workspace-text)]"
              )}
            >
              COD (Effluent)
            </button>
            <button
              onClick={() => setActiveMetric("tss")}
              className={cn(
                "rounded-md px-2.5 py-1 text-sm font-medium transition-colors",
                activeMetric === "tss"
                  ? "bg-[var(--workspace-surface)] text-[var(--workspace-ink)] shadow-xs font-semibold"
                  : "text-[var(--workspace-muted)] hover:text-[var(--workspace-text)]"
              )}
            >
              TSS (Solids)
            </button>
            <button
              onClick={() => setActiveMetric("ph")}
              className={cn(
                "rounded-md px-2.5 py-1 text-sm font-medium transition-colors",
                activeMetric === "ph"
                  ? "bg-[var(--workspace-surface)] text-[var(--workspace-ink)] shadow-xs font-semibold"
                  : "text-[var(--workspace-muted)] hover:text-[var(--workspace-text)]"
              )}
            >
              Outfall pH
            </button>
          </div>

          <button
            onClick={() => {
              const headers = "Time_BST,COD_mgL,COD_Limit,TSS_mgL,TSS_Limit,pH,DO_mgL,Inflow_m3_h\n";
              const rows = data.map((d) => `${d.time},${d.cod},${d.codLimit},${d.tss},${d.tssLimit},${d.ph},${d.do},${d.flowRate}`).join("\n");
              const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `ETP_Telemetry_Trend_${new Date().toISOString().split("T")[0]}.csv`;
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="flex items-center gap-1 text-[12px] font-mono text-[var(--workspace-muted)] hover:text-[var(--workspace-ink)] px-2 py-1 rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-canvas)] hover:bg-[var(--workspace-soft)] transition-colors"
            title="Download Telemetry Points (CSV)"
          >
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* Chart Legend / Active Metric Readout */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-3 text-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-xs"
              style={{ backgroundColor: currentConfig.color }}
            />
            <span className="text-[var(--workspace-text)] font-medium">
              {currentConfig.name}
            </span>
            <span className="text-[var(--workspace-ink)] font-bold font-mono">
              ({currentConfig.currentVal})
            </span>
          </div>

          <div className="flex items-center gap-2 text-[var(--workspace-danger)] font-mono text-[12px]">
            <span className="h-0.5 w-4 bg-[var(--workspace-danger)] inline-block border-t border-dashed border-[var(--workspace-danger)]" />
            <span>{currentConfig.limitLabel}</span>
          </div>
        </div>

        <span className="text-[12px] text-[var(--workspace-muted)] font-mono">
          Scrub across points for telemetry snapshot
        </span>
      </div>

      {/* Graph Canvas */}
      <div className="h-64 sm:h-72 w-full overflow-hidden">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 15, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="metricGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={currentConfig.color} stopOpacity={0.2} />
                <stop offset="95%" stopColor={currentConfig.color} stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--workspace-border)"
              vertical={false}
            />
            <XAxis
              dataKey="time"
              stroke="var(--workspace-muted)"
              tickLine={false}
              tick={{ fontSize: 10, fill: "var(--workspace-muted)", fontFamily: "var(--font-geist-mono)" }}
            />
            <YAxis
              domain={currentConfig.yDomain}
              stroke="var(--workspace-muted)"
              tickLine={false}
              tick={{ fontSize: 10, fill: "var(--workspace-muted)", fontFamily: "var(--font-geist-mono)" }}
            />
            <Tooltip
              content={(props) => (
                <ChartTooltip
                  active={props.active}
                  payload={props.payload}
                  label={props.label}
                  config={currentConfig}
                />
              )}
            />
            <ReferenceLine
              y={currentConfig.limitLine}
              stroke="var(--workspace-danger)"
              strokeDasharray="4 4"
              strokeWidth={1.5}
            />
            <Area
              type="monotone"
              dataKey={activeMetric}
              stroke={currentConfig.color}
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#metricGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Segmented Stage Benchmark Cards (EcoTrack-inspired comparative cards) */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-[var(--workspace-border)]">
        <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-canvas)] p-3 shadow-2xs">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-[var(--workspace-ink)]">Inlet Equalization</span>
            <span className="text-[12px] font-mono text-[var(--workspace-warning)] font-bold bg-[#FEF9EE] px-1.5 py-0.2 rounded border border-[#F6E2B3]">
              pH 10.4
            </span>
          </div>
          <div className="mt-1 flex items-baseline justify-between text-[12px] font-mono">
            <span className="text-[var(--workspace-muted)]">Flow Rate:</span>
            <span className="font-bold text-[var(--workspace-text)]">168.4 m³/h</span>
          </div>
          <div className="mt-2 h-1.5 w-full bg-[var(--workspace-soft)] rounded-full overflow-hidden">
            <div className="h-full bg-[var(--workspace-accent)] rounded-full w-[84%]" />
          </div>
          <div className="mt-1.5 text-[12px] font-mono text-[var(--workspace-muted)] flex justify-between">
            <span>Buffer HRT: 6.5h</span>
            <span>Alkali surge</span>
          </div>
        </div>

        <div className="rounded-xl border border-[#F8D7D7] bg-[#FDF2F2]/60 p-3 shadow-2xs">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-[var(--workspace-danger)]">Biological Aeration</span>
            <span className="text-[12px] font-mono text-[var(--workspace-danger)] font-bold bg-[var(--workspace-surface)] px-1.5 py-0.2 rounded border border-[#F8D7D7]">
              DO 1.55
            </span>
          </div>
          <div className="mt-1 flex items-baseline justify-between text-[12px] font-mono">
            <span className="text-[var(--workspace-muted)]">Biomass (MLSS):</span>
            <span className="font-bold text-[var(--workspace-text)]">3,850 mg/L</span>
          </div>
          <div className="mt-2 h-1.5 w-full bg-[var(--workspace-soft)] rounded-full overflow-hidden">
            <div className="h-full bg-[var(--workspace-danger)] rounded-full w-[38%]" />
          </div>
          <div className="mt-1.5 text-[12px] font-mono text-[var(--workspace-muted)] flex justify-between">
            <span>Floor: 2.0 mg/L</span>
            <span className="text-[var(--workspace-danger)]">Blower trip</span>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-canvas)] p-3 shadow-2xs">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-[var(--workspace-ink)]">Secondary Clarifier</span>
            <span className="text-[12px] font-mono text-[var(--workspace-success)] font-bold bg-[var(--workspace-soft)] px-1.5 py-0.2 rounded border border-[#C5E6D6]">
              Stable
            </span>
          </div>
          <div className="mt-1 flex items-baseline justify-between text-[12px] font-mono">
            <span className="text-[var(--workspace-muted)]">Return Sludge (RAS):</span>
            <span className="font-bold text-[var(--workspace-text)]">85.2 m³/h</span>
          </div>
          <div className="mt-2 h-1.5 w-full bg-[var(--workspace-soft)] rounded-full overflow-hidden">
            <div className="h-full bg-[var(--workspace-success)] rounded-full w-[92%]" />
          </div>
          <div className="mt-1.5 text-[12px] font-mono text-[var(--workspace-muted)] flex justify-between">
            <span>Blanket: 1.10 m</span>
            <span>Target: &lt; 1.20</span>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-canvas)] p-3 shadow-2xs">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-[var(--workspace-ink)]">DoE Final Outfall</span>
            <span className="text-[12px] font-mono text-[var(--workspace-success)] font-bold bg-[var(--workspace-soft)] px-1.5 py-0.2 rounded border border-[#C5E6D6]">
              94.6%
            </span>
          </div>
          <div className="mt-1 flex items-baseline justify-between text-[12px] font-mono">
            <span className="text-[var(--workspace-muted)]">Discharge COD:</span>
            <span className="font-bold text-[var(--workspace-warning)]">188.5 mg/L</span>
          </div>
          <div className="mt-2 h-1.5 w-full bg-[var(--workspace-soft)] rounded-full overflow-hidden">
            <div className="h-full bg-[var(--workspace-success)] rounded-full w-[94%]" />
          </div>
          <div className="mt-1.5 text-[12px] font-mono text-[var(--workspace-muted)] flex justify-between">
            <span>Limit: ≤ 200 mg/L</span>
            <span className="text-[var(--workspace-success)]">Continuous</span>
          </div>
        </div>
      </div>

      {/* Footer Annotation */}
      <div className="mt-3 flex flex-wrap items-center justify-between border-t border-[var(--workspace-border)] pt-2 text-[12px] font-mono text-[var(--workspace-muted)]">
        <div className="flex items-center gap-1.5">
          <Info className="h-3 w-3 text-[var(--workspace-accent)]" />
          <span>Note: COD spike at 11:00 corresponds to Dyehouse Batch 4 reactive wash surge.</span>
        </div>
        <span className="text-[var(--workspace-muted)]">DoE Telemetry Rate: 1.0 Sample / 5 Minutes</span>
      </div>
    </div>
  );
}
