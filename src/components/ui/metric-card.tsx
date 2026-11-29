import * as React from "react";
import { MetricData } from "@/types";
import { cn } from "@/lib/utils";
import { ArrowUpRight, ArrowDownRight, Minus, AlertTriangle, ShieldCheck } from "lucide-react";
import { StatusDot } from "./badge";

export interface MetricCardProps {
  metric: MetricData;
  className?: string;
  onClick?: () => void;
}

// Clean concise display titles so words are NEVER truncated with "..."
const PARAMETER_NAMES: Record<string, { title: string; subtitle: string }> = {
  "metric-ph": { title: "Effluent Discharge pH", subtitle: "DoE Station 01 Outfall" },
  "metric-cod": { title: "Chemical Oxygen Demand", subtitle: "COD Final Outfall" },
  "metric-bod": { title: "Biochemical Oxygen", subtitle: "BOD₅ Outfall Standard" },
  "metric-tss": { title: "Total Suspended Solids", subtitle: "TSS Filter Outfall" },
  "metric-do": { title: "Dissolved Oxygen (DO)", subtitle: "Aeration Basin #02" },
  "metric-color": { title: "True Effluent Color", subtitle: "Decoloration Unit" },
};

export function MetricCard({ metric, className, onClick }: MetricCardProps) {
  const isCritical = metric.status === "critical";
  const isWarning = metric.status === "warning";
  const isNormal = metric.status === "normal";

  // Industrial accent border & status styles
  const cardBorder = isCritical
    ? "border border-[#FAD2D2] bg-gradient-to-b from-[#FFFFFF] to-[#FDF8F8] shadow-xs"
    : isWarning
    ? "border border-[#FBEAC9] bg-gradient-to-b from-[#FFFFFF] to-[#FEFCF9] shadow-xs"
    : "border border-[#E1EAE6] bg-[#FFFFFF] shadow-xs";

  const displayInfo = PARAMETER_NAMES[metric.id] || {
    title: metric.label,
    subtitle: metric.stage,
  };

  // Sparkline calculations strictly constrained within a viewBox
  const vbWidth = 70;
  const vbHeight = 24;
  const padX = 3;
  const padY = 3;

  const sparkMin = Math.min(...metric.sparkline);
  const sparkMax = Math.max(...metric.sparkline);
  const sparkRange = sparkMax - sparkMin || 1;

  const coords = metric.sparkline.map((val, idx) => {
    const x = padX + (idx / (metric.sparkline.length - 1)) * (vbWidth - padX * 2);
    const y = vbHeight - padY - ((val - sparkMin) / sparkRange) * (vbHeight - padY * 2);
    return { x, y };
  });

  const pathD = coords.reduce((acc, pt, idx) => {
    if (idx === 0) return `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
    const prev = coords[idx - 1];
    const cx = ((prev.x + pt.x) / 2).toFixed(1);
    return `${acc} C ${cx} ${prev.y.toFixed(1)}, ${cx} ${pt.y.toFixed(1)}, ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
  }, "");

  const lastPt = coords[coords.length - 1];
  const firstPt = coords[0];
  const areaD = `${pathD} L ${lastPt.x.toFixed(1)} ${vbHeight} L ${firstPt.x.toFixed(1)} ${vbHeight} Z`;

  const strokeColor = isCritical ? "#D45F5F" : isWarning ? "#D69A36" : "#27845F";
  const gradientId = `spark-grad-${metric.id}`;

  return (
    <div
      onClick={onClick}
      className={cn(
        "group relative flex flex-col justify-between rounded-2xl p-3 sm:p-3.5 transition-all duration-200 select-none overflow-hidden",
        cardBorder,
        onClick && "cursor-pointer hover:-translate-y-0.5 hover:shadow-md",
        className
      )}
    >
      {/* Top Header: Code Badge + Status Pill */}
      <div>
        <div className="flex items-center justify-between gap-1 mb-1.5">
          <span className="font-mono text-[11px] font-bold text-[#174F49] bg-[#EAF2EF] px-1.5 py-0.5 rounded border border-[#B9DED3]">
            {metric.code}
          </span>

          <div className="flex items-center gap-1 shrink-0">
            <StatusDot status={metric.status} pulse={isCritical} />
            <span
              className={cn(
                "text-[9px] font-medium px-1.5 py-0.5 rounded-full capitalize font-mono",
                isCritical && "bg-[#FDF2F2] text-[#D45F5F] border border-[#FAD2D2]",
                isWarning && "bg-[#FEF9EE] text-[#D69A36] border border-[#FBEAC9]",
                isNormal && "bg-[#EDF7F2] text-[#27845F] border border-[#C5E6D6]"
              )}
            >
              {metric.status}
            </span>
          </div>
        </div>

        {/* Parameter Title & Subtitle (No truncation!) */}
        <h4 className="text-[11px] sm:text-xs font-bold text-[#263B38] leading-tight truncate">
          {displayInfo.title}
        </h4>
        <p className="text-[9px] sm:text-[10px] text-[#71847E] font-sans leading-tight mt-0.5 truncate">
          {displayInfo.subtitle}
        </p>
      </div>

      {/* Center: Numeric Value + Embedded Constrained Sparkline */}
      <div className="my-2 flex items-end justify-between gap-1 overflow-hidden">
        <div className="flex items-baseline gap-1 min-w-0">
          <span
            className={cn(
              "font-mono text-lg sm:text-xl font-bold tracking-tight truncate",
              isCritical ? "text-[#D45F5F]" : isWarning ? "text-[#D69A36]" : "text-[#174F49]"
            )}
          >
            {metric.value}
          </span>
          <span className="text-[9px] sm:text-[10px] text-[#71847E] font-medium shrink-0">
            {metric.unit}
          </span>
        </div>

        {/* Constrained SVG Sparkline — 100% contained within card */}
        <div className="shrink-0 w-12 sm:w-14 h-5 sm:h-6 overflow-hidden rounded bg-[#F6F9F8] border border-[#E1EAE6]/60 p-0.5">
          <svg
            viewBox={`0 0 ${vbWidth} ${vbHeight}`}
            preserveAspectRatio="none"
            className="w-full h-full block overflow-hidden"
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={strokeColor} stopOpacity={0.3} />
                <stop offset="100%" stopColor={strokeColor} stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <path d={areaD} fill={`url(#${gradientId})`} />
            <path
              d={pathD}
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* Bottom Bar: Limit Standard & Trend % (Clean 2-Column) */}
      <div className="flex items-center justify-between border-t border-[#E1EAE6] pt-1.5 text-[10px] gap-1 overflow-hidden">
        <div className="flex items-center gap-1 text-[#71847E] min-w-0">
          {isCritical ? (
            <AlertTriangle className="h-3 w-3 text-[#D45F5F] shrink-0" />
          ) : isWarning ? (
            <AlertTriangle className="h-3 w-3 text-[#D69A36] shrink-0" />
          ) : (
            <ShieldCheck className="h-3 w-3 text-[#27845F] shrink-0" />
          )}
          <span className="font-mono text-[#263B38] font-medium text-[9px] truncate">
            {metric.doeStandardLimit}
          </span>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <span
            className={cn(
              "flex items-center text-[10px] font-mono font-bold",
              metric.trend === "up" && (isCritical || isWarning ? "text-[#D45F5F]" : "text-[#27845F]"),
              metric.trend === "down" && (isCritical ? "text-[#D45F5F]" : "text-[#27845F]"),
              metric.trend === "stable" && "text-[#71847E]"
            )}
          >
            {metric.trend === "up" && <ArrowUpRight className="h-3 w-3" />}
            {metric.trend === "down" && <ArrowDownRight className="h-3 w-3" />}
            {metric.trend === "stable" && <Minus className="h-3 w-3" />}
            {metric.change24h > 0 ? `+${metric.change24h}%` : `${metric.change24h}%`}
          </span>
        </div>
      </div>
    </div>
  );
}
