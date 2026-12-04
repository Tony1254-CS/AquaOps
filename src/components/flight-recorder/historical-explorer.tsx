"use client";

import * as React from "react";
import {
  Calendar,
  FileDown,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  TrendingUp,
  Zap,
  Droplets,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAppStore } from "@/lib/store/app-store";
import {
  PLANTS_METADATA,
  getHistoricalRecordsForPlant,
  getPlantMetadata,
  calculateSpecificEnergy,
  calculatePollutantLoad,
} from "@/lib/historical-data";
import { HistoricalMonthRecord, PlantKey } from "@/types";
import { cn } from "@/lib/utils";

type ParameterKey = "cod" | "bod5" | "tds" | "tss" | "do" | "svi" | "mlss" | "influentFlow" | "electricityKwhMonth" | "specificEnergyKwhM3";

interface ParamConfig {
  key: ParameterKey;
  label: string;
  unit: string;
  doeLimit?: string;
  doeLimitVal?: number;
  color: string;
  secondaryColor?: string;
}

const PARAM_CONFIGS: Record<ParameterKey, ParamConfig> = {
  cod: { key: "cod", label: "COD", unit: "mg/L", doeLimit: "≤ 200 mg/L", doeLimitVal: 200, color: "var(--workspace-ink)" },
  bod5: { key: "bod5", label: "BOD₅", unit: "mg/L", doeLimit: "≤ 50 mg/L", doeLimitVal: 50, color: "var(--workspace-accent)" },
  tds: { key: "tds", label: "TDS", unit: "mg/L", doeLimit: "≤ 2,100 mg/L", doeLimitVal: 2100, color: "var(--workspace-tint)" },
  tss: { key: "tss", label: "TSS", unit: "mg/L", doeLimit: "≤ 100 mg/L", doeLimitVal: 100, color: "var(--workspace-success)" },
  do: { key: "do", label: "DO (Basin 02)", unit: "mg/L", doeLimit: "2.0 - 4.0 mg/L", doeLimitVal: 2.0, color: "#2E5C55" },
  svi: { key: "svi", label: "SVI", unit: "mL/g", doeLimit: "80 - 150 mL/g", color: "#638A7E" },
  mlss: { key: "mlss", label: "MLSS", unit: "mg/L", doeLimit: "3,000 - 4,500 mg/L", color: "#8B6508" },
  influentFlow: { key: "influentFlow", label: "Daily Flow", unit: "m³/day", doeLimit: "Nominal 4,000 m³/d", color: "#1E6B60" },
  electricityKwhMonth: { key: "electricityKwhMonth", label: "Electricity", unit: "kWh/mo", color: "#B45309" },
  specificEnergyKwhM3: { key: "specificEnergyKwhM3", label: "Specific Energy", unit: "kWh/m³", doeLimit: "Target 0.55 - 0.70", color: "#0F766E" },
};

export function HistoricalExplorer() {
  const { selectedPlantId, setSelectedPlantId } = useAppStore();
  const [selectedParam, setSelectedParam] = React.useState<ParameterKey>("cod");
  const [compareParam, setCompareParam] = React.useState<ParameterKey | null>(null);
  const [yearFilter, setYearFilter] = React.useState<"ALL" | 2022 | 2023 | 2024 | 2025>("ALL");
  const [selectedRecord, setSelectedRecord] = React.useState<HistoricalMonthRecord | null>(null);
  const [showClosureOnly, setShowClosureOnly] = React.useState(false);

  const plantMeta = getPlantMetadata(selectedPlantId);
  const plantRecords = React.useMemo(
    () => getHistoricalRecordsForPlant(selectedPlantId),
    [selectedPlantId]
  );

  // Filter records
  const filteredRecords = React.useMemo(() => {
    return plantRecords.filter((rec) => {
      const matchYear = yearFilter === "ALL" || rec.year === yearFilter;
      const matchClosure = !showClosureOnly || !!rec.closureMarker;
      return matchYear && matchClosure;
    });
  }, [plantRecords, yearFilter, showClosureOnly]);

  const pConfig = PARAM_CONFIGS[selectedParam];
  const pCompareConfig = compareParam ? PARAM_CONFIGS[compareParam] : null;

  // Chart range calculations
  const values = filteredRecords
    .map((r) => r[selectedParam])
    .filter((v): v is number => v !== null && v !== undefined);

  const minVal = values.length > 0 ? Math.min(...values) : 0;
  const maxVal = values.length > 0 ? Math.max(...values) : 100;
  const padding = (maxVal - minVal) * 0.15 || 10;
  const chartMin = Math.max(0, Math.floor(minVal - padding));
  const chartMax = Math.ceil(maxVal + padding);

  // Comparison parameter ranges
  const compareValues = pCompareConfig
    ? filteredRecords
        .map((r) => r[pCompareConfig.key])
        .filter((v): v is number => v !== null && v !== undefined)
    : [];
  const compMinVal = compareValues.length > 0 ? Math.min(...compareValues) : 0;
  const compMaxVal = compareValues.length > 0 ? Math.max(...compareValues) : 100;
  const compPadding = (compMaxVal - compMinVal) * 0.15 || 10;
  const compChartMin = Math.max(0, Math.floor(compMinVal - compPadding));
  const compChartMax = Math.ceil(compMaxVal + compPadding);

  // CSV Export
  const handleExportCSV = () => {
    const headers = [
      "Month",
      "Year",
      "COD (mg/L)",
      "BOD5 (mg/L)",
      "TDS (mg/L)",
      "TSS (mg/L)",
      "DO (mg/L)",
      "SVI (mL/g)",
      "MLSS (mg/L)",
      "Influent Flow (m3/day)",
      "Electricity (kWh/month)",
      "Specific Energy (kWh/m3)",
      "Closure Marker",
      "Provenance",
      "Notes",
    ];

    const rows = filteredRecords.map((r) => [
      r.month,
      r.year,
      r.cod ?? "MISSING",
      r.bod5 ?? "MISSING",
      r.tds ?? "MISSING",
      r.tss ?? "MISSING",
      r.do ?? "MISSING",
      r.svi ?? "MISSING",
      r.mlss ?? "MISSING",
      r.influentFlow ?? "MISSING",
      r.electricityKwhMonth ?? "MISSING",
      r.specificEnergyKwhM3 ?? "UNCOMPUTABLE",
      r.closureMarker ? `"${r.closureMarker.label}"` : "NORMAL_OPS",
      r.provenance,
      r.missingReason ? `"${r.missingReason}"` : r.closureMarker ? `"${r.closureMarker.note}"` : "Standard monitoring",
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `AquaOps_${selectedPlantId}_Historical_${yearFilter}_${selectedParam}_${Date.now()}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner: Scientific Context & Plant Selector */}
      <div className="rounded-xl border border-[var(--workspace-tint)] bg-[var(--workspace-canvas)] p-4 text-sm text-[var(--workspace-text)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-[var(--workspace-ink)] uppercase tracking-wide">
              48-Month Longitudinal ETP Dataset
            </span>
            <Badge variant="neutral" className="bg-[var(--workspace-surface)] text-[var(--workspace-ink)] border-[var(--workspace-accent)] text-[12px]">
              Jan 2022 – Dec 2025
            </Badge>
            <Badge variant="emerald" className="bg-[var(--workspace-soft)] text-[var(--workspace-success)] border-[var(--workspace-success)] text-[12px]">
              Published records ({selectedPlantId === "CAS" ? "100%" : selectedPlantId === "MBR-RO" ? "97.9%" : "95.8%"} Complete)
            </Badge>
            <Badge variant="neutral" className="bg-[var(--workspace-surface)] border-[#638A7E] text-[#2E5C55] text-[12px]">
              DOI: 10.17632/t48gky2cn7.1
            </Badge>
          </div>
          <p className="text-[var(--workspace-muted)]">
            <span className="font-semibold text-[var(--workspace-ink)]">{plantMeta.name}</span> ({plantMeta.technology}) • Design Capacity: {plantMeta.designCapacityM3Day.toLocaleString()} m³/day • ECR Standard COD: ≤ 200 mg/L.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          {/* Quick Plant Switcher */}
          <div className="flex items-center gap-1 p-1 bg-[var(--workspace-surface)] rounded-lg border border-[var(--workspace-border)]">
            {(Object.keys(PLANTS_METADATA) as PlantKey[]).map((pKey) => {
              const meta = PLANTS_METADATA[pKey];
              const isPlantActive = selectedPlantId === pKey;
              return (
                <button
                  key={pKey}
                  onClick={() => {
                    setSelectedPlantId(pKey);
                    setSelectedRecord(null);
                  }}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-sm font-semibold transition-all",
                    isPlantActive
                      ? "bg-[var(--workspace-ink)] text-white shadow-xs"
                      : "text-[var(--workspace-muted)] hover:text-[var(--workspace-ink)] hover:bg-[var(--workspace-canvas)]"
                  )}
                  title={meta.name}
                >
                  <span>{pKey}</span>
                  <span className="hidden sm:inline text-[12px] ml-1 opacity-75">
                    ({meta.technology.split(" ")[0]})
                  </span>
                </button>
              );
            })}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            className="border-[var(--workspace-ink)] text-[var(--workspace-ink)] hover:bg-[var(--workspace-tint)]/30 h-8 text-sm font-semibold"
          >
            <FileDown className="h-3.5 w-3.5 mr-1.5" />
            Export Historical CSV
          </Button>
        </div>
      </div>

      {/* Control Toolbar: Parameter Selector, Years, Comparison */}
      <div className="space-y-3 bg-[var(--workspace-surface)] p-4 rounded-xl border border-[var(--workspace-border)]">
        {/* Primary Parameter Pills */}
        <div>
          <span className="text-[12px] font-bold uppercase tracking-wider text-[var(--workspace-muted)] block mb-2">
            Primary Parameter Trend:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(PARAM_CONFIGS) as ParameterKey[]).map((key) => {
              const cfg = PARAM_CONFIGS[key];
              const isSelected = selectedParam === key;
              return (
                <button
                  key={key}
                  onClick={() => setSelectedParam(key)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 border",
                    isSelected
                      ? "bg-[var(--workspace-ink)] text-white border-[var(--workspace-ink)] shadow-xs font-semibold"
                      : "bg-[var(--workspace-surface)] text-[var(--workspace-text)] border-[var(--workspace-border)] hover:border-[var(--workspace-accent)] hover:bg-[var(--workspace-canvas)]"
                  )}
                >
                  <span>{cfg.label}</span>
                  <span className={cn("text-[12px]", isSelected ? "text-[var(--workspace-tint)]" : "text-[var(--workspace-muted)]")}>
                    ({cfg.unit})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Second Row: Year Filter, Comparison Mode, Eid Filter */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#F0F4F2]">
          {/* Year Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-[12px] font-bold text-[var(--workspace-muted)] uppercase mr-1">Period:</span>
            {(["ALL", 2022, 2023, 2024, 2025] as const).map((yr) => (
              <button
                key={yr}
                onClick={() => setYearFilter(yr)}
                className={cn(
                  "px-2.5 py-1 rounded-md text-sm font-medium transition-colors border",
                  yearFilter === yr
                    ? "bg-[var(--workspace-accent)] text-white border-[var(--workspace-accent)] font-semibold"
                    : "bg-[var(--workspace-surface)] text-[var(--workspace-muted)] border-[var(--workspace-border)] hover:text-[var(--workspace-ink)]"
                )}
              >
                {yr === "ALL" ? "All 48 Months" : yr}
              </button>
            ))}
          </div>

          {/* Secondary Parameter Toggle for Comparison */}
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-bold text-[var(--workspace-muted)] uppercase">Compare With:</span>
            <select
              aria-label="Compare with secondary parameter"
              value={compareParam || "NONE"}
              onChange={(e) =>
                setCompareParam(e.target.value === "NONE" ? null : (e.target.value as ParameterKey))
              }
              className="h-8 rounded-md border border-[var(--workspace-border)] bg-[var(--workspace-surface)] px-2 text-sm text-[var(--workspace-text)] focus:border-[var(--workspace-accent)] focus:outline-hidden"
            >
              <option value="NONE">None (Single Parameter)</option>
              {(Object.keys(PARAM_CONFIGS) as ParameterKey[])
                .filter((k) => k !== selectedParam)
                .map((k) => (
                  <option key={k} value={k}>
                    {PARAM_CONFIGS[k].label} ({PARAM_CONFIGS[k].unit})
                  </option>
                ))}
            </select>

            <button
              onClick={() => setShowClosureOnly(!showClosureOnly)}
              className={cn(
                "h-8 px-2.5 rounded-md text-sm font-medium border flex items-center gap-1.5 transition-colors",
                showClosureOnly
                  ? "bg-[#B45309] text-white border-[#B45309]"
                  : "bg-[var(--workspace-surface)] text-[var(--workspace-muted)] border-[var(--workspace-border)] hover:text-[#B45309]"
              )}
            >
              <Calendar className="h-3.5 w-3.5" />
              Eid Closures Only
            </button>
          </div>
        </div>
      </div>

      {/* Main Longitudinal Trend Chart */}
      <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#F0F4F2] gap-2">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[var(--workspace-accent)]" />
              <h3 className="text-sm font-bold text-[var(--workspace-ink)] uppercase tracking-wide">
                Longitudinal Trend: {pConfig.label} ({pConfig.unit})
                {pCompareConfig && (
                  <span className="text-[#B45309] font-semibold ml-2">
                    vs {pCompareConfig.label} ({pCompareConfig.unit})
                  </span>
                )}
              </h3>
            </div>
            <p className="text-sm text-[var(--workspace-muted)] mt-0.5">
              {filteredRecords.length} monthly observations plotted. Interactive timeline: click any monthly point for audited bench-lab provenance.
            </p>
          </div>

          <div className="flex items-center gap-3 text-sm">
            {pConfig.doeLimit && (
              <div className="flex items-center gap-1.5 text-[var(--workspace-ink)] bg-[var(--workspace-soft)] px-2.5 py-1 rounded-md border border-[var(--workspace-tint)]">
                <span className="font-semibold">Standard:</span>
                <span className="font-mono">{pConfig.doeLimit}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <span className="inline-block w-3 h-3 rounded-full bg-[var(--workspace-ink)]" />
              <span className="text-[var(--workspace-text)] font-medium">{pConfig.label}</span>
              {pCompareConfig && (
                <>
                  <span className="inline-block w-3 h-3 rounded-full bg-[#B45309] ml-2" />
                  <span className="text-[#B45309] font-medium">{pCompareConfig.label}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* SVG Longitudinal Graph */}
        <div className="mt-4 relative overflow-x-auto">
          <div className="min-w-[760px] h-72">
            <svg className="w-full h-full" viewBox="0 0 1000 260" preserveAspectRatio="none">
              {/* Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = 220 - ratio * 190;
                const val = Math.round(chartMin + ratio * (chartMax - chartMin));
                return (
                  <g key={ratio}>
                    <line x1="50" y1={y} x2="980" y2={y} stroke="#F0F4F2" strokeWidth="1" />
                    <text x="42" y={y + 4} textAnchor="end" fontSize="10" fill="var(--workspace-muted)" fontFamily="monospace">
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Regulatory Limit Reference Line */}
              {pConfig.doeLimitVal && pConfig.doeLimitVal >= chartMin && pConfig.doeLimitVal <= chartMax && (
                <g>
                  {(() => {
                    const yLimit = 220 - ((pConfig.doeLimitVal - chartMin) / (chartMax - chartMin)) * 190;
                    return (
                      <>
                        <line x1="50" y1={yLimit} x2="980" y2={yLimit} stroke="#D97706" strokeWidth="1.5" strokeDasharray="4 4" />
                        <text x="975" y={yLimit - 4} textAnchor="end" fontSize="9" fill="#D97706" fontWeight="bold">
                          DoE Standard ({pConfig.doeLimitVal} {pConfig.unit})
                        </text>
                      </>
                    );
                  })()}
                </g>
              )}

              {/* Eid Shutdown Zones */}
              {filteredRecords.map((r, idx) => {
                if (!r.closureMarker) return null;
                const total = filteredRecords.length;
                const x = 50 + (idx / Math.max(1, total - 1)) * 930;
                return (
                  <g key={`closure-${r.month}`}>
                    <rect x={x - 10} y="30" width="20" height="190" fill="#FEF3C7" opacity="0.4" />
                    <line x1={x} y1="30" x2={x} y2="220" stroke="#B45309" strokeWidth="1" strokeDasharray="2 2" />
                    <text x={x} y="24" textAnchor="middle" fontSize="8.5" fill="#B45309" fontWeight="bold">
                      {r.closureMarker.type === "EID_UL_FITR" ? "🌙 Fitr" : "🐑 Adha"}
                    </text>
                  </g>
                );
              })}

              {/* Secondary Comparison Curve */}
              {pCompareConfig && (() => {
                const points = filteredRecords
                  .map((r, idx) => {
                    const val = r[pCompareConfig.key];
                    if (val === null || val === undefined) return null;
                    const total = filteredRecords.length;
                    const x = 50 + (idx / Math.max(1, total - 1)) * 930;
                    const y = 220 - ((val - compChartMin) / (compChartMax - compChartMin || 1)) * 190;
                    return `${x},${y}`;
                  })
                  .filter(Boolean)
                  .join(" ");

                return points.length > 0 ? (
                  <polyline
                    fill="none"
                    stroke="#B45309"
                    strokeWidth="2"
                    strokeDasharray="4 2"
                    points={points}
                  />
                ) : null;
              })()}

              {/* Primary Line Curve */}
              {(() => {
                const points = filteredRecords
                  .map((r, idx) => {
                    const val = r[selectedParam];
                    if (val === null || val === undefined) return null;
                    const total = filteredRecords.length;
                    const x = 50 + (idx / Math.max(1, total - 1)) * 930;
                    const y = 220 - ((val - chartMin) / (chartMax - chartMin || 1)) * 190;
                    return `${x},${y}`;
                  })
                  .filter(Boolean)
                  .join(" ");

                return (
                  <polyline
                    fill="none"
                    stroke="var(--workspace-ink)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={points}
                  />
                );
              })()}

              {/* Data Point Circles and Missing Month Marks */}
              {filteredRecords.map((r, idx) => {
                const total = filteredRecords.length;
                const x = 50 + (idx / Math.max(1, total - 1)) * 930;
                const val = r[selectedParam];
                const isSelected = selectedRecord?.month === r.month;

                if (val === null || val === undefined) {
                  // Missing Month Marker
                  return (
                    <g
                      key={`missing-${r.month}`}
                      className="cursor-pointer"
                      onClick={() => setSelectedRecord(r)}
                    >
                      <circle cx={x} cy="220" r="4.5" fill="#EF4444" stroke="var(--workspace-surface)" strokeWidth="1.5" />
                      <line x1={x - 3} y1="217" x2={x + 3} y2="223" stroke="var(--workspace-surface)" strokeWidth="1" />
                      <line x1={x + 3} y1="217" x2={x - 3} y2="223" stroke="var(--workspace-surface)" strokeWidth="1" />
                    </g>
                  );
                }

                const y = 220 - ((val - chartMin) / (chartMax - chartMin || 1)) * 190;
                return (
                  <g
                    key={r.month}
                    className="cursor-pointer group"
                    onClick={() => setSelectedRecord(r)}
                  >
                    <circle
                      cx={x}
                      cy={y}
                      r={isSelected ? 6 : 4}
                      fill={isSelected ? "var(--workspace-accent)" : "var(--workspace-ink)"}
                      stroke="var(--workspace-surface)"
                      strokeWidth="1.5"
                      className="transition-all hover:scale-125"
                    />
                  </g>
                );
              })}

              {/* X-Axis Month Labels */}
              {filteredRecords.map((r, idx) => {
                // Show label every few months depending on count
                const total = filteredRecords.length;
                const step = total > 24 ? 3 : total > 12 ? 2 : 1;
                if (idx % step !== 0 && idx !== total - 1) return null;

                const x = 50 + (idx / Math.max(1, total - 1)) * 930;
                return (
                  <text
                    key={`label-${r.month}`}
                    x={x}
                    y="245"
                    textAnchor="middle"
                    fontSize="9.5"
                    fill="var(--workspace-muted)"
                    fontFamily="monospace"
                  >
                    {r.monthLabel}
                  </text>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Legend / Guidance Footer */}
        <div className="mt-3 pt-3 border-t border-[#F0F4F2] flex flex-wrap items-center justify-between text-[12px] text-[var(--workspace-muted)]">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--workspace-ink)]" /> Primary Recorded Data
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444]" /> Documented Missing / Sensor Overhaul
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#FEF3C7] border border-[#B45309]" /> Eid Factory Shutdown
            </span>
          </div>
          <span>Select any data point or row below for full audit drill-down</span>
        </div>
      </div>

      {/* Drill-Down Inspector: Selected Month Details */}
      {selectedRecord && (
        <div className="rounded-xl border border-[var(--workspace-accent)] bg-[var(--workspace-surface)] p-5 shadow-sm space-y-4 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[var(--workspace-border)] gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold uppercase text-[var(--workspace-muted)]">Monthly Audit Dossier</span>
                <span className="text-base font-bold text-[var(--workspace-ink)] font-mono">{selectedRecord.monthLabel}</span>
                <Badge
                  variant="neutral"
                  className={cn(
                    "text-[12px]",
                    selectedRecord.provenance === "REAL DATA"
                      ? "bg-[var(--workspace-soft)] text-[var(--workspace-success)] border-[var(--workspace-success)]"
                      : "bg-[#FEF3C7] text-[#B45309] border-[#B45309]"
                  )}
                >
                  {selectedRecord.provenance}
                </Badge>
              </div>
              <p className="text-sm text-[var(--workspace-muted)] mt-0.5">
                Apex Textile Mills Ltd ETP Unit #02 • Station GAZ-ETP-002
              </p>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedRecord(null)}
              className="text-[var(--workspace-muted)] hover:text-[var(--workspace-ink)] h-7 text-sm"
            >
              Close Inspection
            </Button>
          </div>

          {/* Eid Shutdown Notice if applicable */}
          {selectedRecord.closureMarker && (
            <div className="rounded-lg border border-[#B45309]/30 bg-[#FEF3C7]/40 p-3 text-sm text-[#92400E] space-y-1">
              <div className="flex items-center justify-between font-bold">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-[#B45309]" />
                  {selectedRecord.closureMarker.label} ({selectedRecord.closureMarker.dates})
                </span>
                <Badge variant="amber" className="bg-[var(--workspace-surface)] text-[#B45309] border-[#B45309] text-[12px]">
                  {selectedRecord.closureMarker.provenance}
                </Badge>
              </div>
              <p className="text-[12px] leading-relaxed font-sans">{selectedRecord.closureMarker.note}</p>
            </div>
          )}

          {/* Missing Observation Warning if applicable */}
          {selectedRecord.missingReason && (
            <div className="rounded-lg border border-[#EF4444]/30 bg-[#FEF2F2] p-3 text-sm text-[#B91C1C] flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Observation Incomplete:</span>
                <p className="text-[12px] mt-0.5">{selectedRecord.missingReason}</p>
              </div>
            </div>
          )}

          {/* Parameter Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {[
              { label: "COD", val: selectedRecord.cod, unit: "mg/L", limit: 200 },
              { label: "BOD₅", val: selectedRecord.bod5, unit: "mg/L", limit: 50 },
              { label: "TDS", val: selectedRecord.tds, unit: "mg/L", limit: 2100 },
              { label: "TSS", val: selectedRecord.tss, unit: "mg/L", limit: 100 },
              { label: "DO (Basin 02)", val: selectedRecord.do, unit: "mg/L", minLimit: 2.0 },
              { label: "SVI", val: selectedRecord.svi, unit: "mL/g", limit: 150 },
            ].map((item) => {
              const isMissing = item.val === null || item.val === undefined;
              const isExceed =
                !isMissing && item.limit ? (item.val as number) > item.limit : false;
              const isUnderFloor =
                !isMissing && item.minLimit ? (item.val as number) < item.minLimit : false;

              return (
                <div key={item.label} className="p-2.5 rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-canvas)]">
                  <span className="text-[12px] font-bold text-[var(--workspace-muted)] uppercase block">{item.label}</span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span
                      className={cn(
                        "text-base font-bold font-mono",
                        isMissing
                          ? "text-[#EF4444]"
                          : isExceed || isUnderFloor
                          ? "text-[#D97706]"
                          : "text-[var(--workspace-ink)]"
                      )}
                    >
                      {isMissing ? "Gapped" : item.val}
                    </span>
                    <span className="text-[12px] text-[var(--workspace-muted)]">{item.unit}</span>
                  </div>
                  <span className="text-[12px] text-[var(--workspace-muted)] mt-1 block">
                    {item.limit ? `Limit ≤ ${item.limit}` : `Floor ≥ ${item.minLimit}`}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Resource & Energy Calculations for this Month */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
            {/* Specific Energy */}
            {(() => {
              const specEnergy = calculateSpecificEnergy(
                selectedRecord.electricityKwhMonth,
                selectedRecord.treatedVolumeM3Month,
                selectedRecord.monthLabel
              );
              return (
                <div className="p-3 rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-surface)] space-y-1">
                  <div className="flex items-center justify-between text-sm font-bold text-[var(--workspace-ink)]">
                    <span className="flex items-center gap-1.5">
                      <Zap className="h-3.5 w-3.5 text-[var(--workspace-accent)]" /> Specific Energy
                    </span>
                    <span className="font-mono text-sm">
                      {specEnergy.isComputable ? `${specEnergy.specificEnergyKwhM3} kWh/m³` : "Uncomputable"}
                    </span>
                  </div>
                  <p className="text-[12px] text-[var(--workspace-muted)]">
                    {specEnergy.isComputable
                      ? `${selectedRecord.electricityKwhMonth?.toLocaleString()} kWh ÷ ${selectedRecord.treatedVolumeM3Month?.toLocaleString()} m³`
                      : specEnergy.reason}
                  </p>
                </div>
              );
            })()}

            {/* Pollutant COD Load */}
            {(() => {
              const codLoad = calculatePollutantLoad(
                "COD",
                selectedRecord.cod,
                selectedRecord.influentFlow,
                selectedRecord.monthLabel
              );
              return (
                <div className="p-3 rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-surface)] space-y-1">
                  <div className="flex items-center justify-between text-sm font-bold text-[var(--workspace-ink)]">
                    <span className="flex items-center gap-1.5">
                      <Droplets className="h-3.5 w-3.5 text-[var(--workspace-ink)]" /> Daily COD Mass Load
                    </span>
                    <span className="font-mono text-sm">
                      {codLoad.isComputable ? `${codLoad.loadKgDay} kg/day` : "Uncomputable"}
                    </span>
                  </div>
                  <p className="text-[12px] text-[var(--workspace-muted)]">
                    {codLoad.isComputable
                      ? `(${selectedRecord.cod} mg/L × ${selectedRecord.influentFlow} m³/d) ÷ 1,000`
                      : codLoad.reason}
                  </p>
                </div>
              );
            })()}

            {/* Completeness Score */}
            <div className="p-3 rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-surface)] space-y-1">
              <div className="flex items-center justify-between text-sm font-bold text-[var(--workspace-ink)]">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--workspace-success)]" /> Data Completeness
                </span>
                <span className="font-mono text-sm">{selectedRecord.dataCompletenessScore}%</span>
              </div>
              <p className="text-[12px] text-[var(--workspace-muted)]">
                {selectedRecord.dataCompletenessScore === 100
                  ? "All required statutory parameters present."
                  : "Observation gap recorded; no synthetic imputation."}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tabular Ledger: All Filtered Months */}
      <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] overflow-hidden shadow-xs">
        <div className="p-4 border-b border-[var(--workspace-border)] flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wide text-[var(--workspace-ink)]">
              Historical Observations Register ({filteredRecords.length} Months)
            </h4>
            <p className="text-[12px] text-[var(--workspace-muted)]">
              Audited bench-lab logbook and SCADA billing ledger records.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-[var(--workspace-canvas)] text-[var(--workspace-muted)] font-bold border-b border-[var(--workspace-border)]">
                <th className="py-2.5 px-3">Month</th>
                <th className="py-2.5 px-3">COD (mg/L)</th>
                <th className="py-2.5 px-3">BOD₅ (mg/L)</th>
                <th className="py-2.5 px-3">TDS (mg/L)</th>
                <th className="py-2.5 px-3">TSS (mg/L)</th>
                <th className="py-2.5 px-3">DO (mg/L)</th>
                <th className="py-2.5 px-3">SVI (mL/g)</th>
                <th className="py-2.5 px-3">Flow (m³/d)</th>
                <th className="py-2.5 px-3">kWh/m³</th>
                <th className="py-2.5 px-3">Operational Status</th>
                <th className="py-2.5 px-3">Provenance</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--workspace-border)]">
              {filteredRecords.map((r) => {
                const isSelected = selectedRecord?.month === r.month;
                return (
                  <tr
                    key={r.month}
                    className={cn(
                      "hover:bg-[var(--workspace-canvas)] transition-colors cursor-pointer",
                      isSelected && "bg-[var(--workspace-soft)]"
                    )}
                    onClick={() => setSelectedRecord(r)}
                  >
                    <td className="py-2.5 px-3 font-mono font-bold text-[var(--workspace-ink)]">{r.monthLabel}</td>
                    <td className="py-2.5 px-3 font-mono">{r.cod ?? <span className="text-[#EF4444]">Gap</span>}</td>
                    <td className="py-2.5 px-3 font-mono">{r.bod5 ?? <span className="text-[#EF4444]">Gap</span>}</td>
                    <td className="py-2.5 px-3 font-mono">{r.tds ?? <span className="text-[#EF4444]">Gap</span>}</td>
                    <td className="py-2.5 px-3 font-mono">{r.tss ?? <span className="text-[#EF4444]">Gap</span>}</td>
                    <td className="py-2.5 px-3 font-mono">{r.do ?? <span className="text-[#EF4444]">Gap</span>}</td>
                    <td className="py-2.5 px-3 font-mono">{r.svi ?? <span className="text-[#EF4444]">Gap</span>}</td>
                    <td className="py-2.5 px-3 font-mono">{r.influentFlow?.toLocaleString() ?? <span className="text-[#EF4444]">Gap</span>}</td>
                    <td className="py-2.5 px-3 font-mono font-semibold text-[#0F766E]">
                      {r.specificEnergyKwhM3 ?? <span className="text-[var(--workspace-muted)]">—</span>}
                    </td>
                    <td className="py-2.5 px-3">
                      {r.closureMarker ? (
                        <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#B45309] bg-[#FEF3C7] px-2 py-0.5 rounded-md">
                          {r.closureMarker.type === "EID_UL_FITR" ? "Eid-ul-Fitr" : "Eid-ul-Adha"}
                        </span>
                      ) : r.missingReason ? (
                        <span className="text-[12px] text-[#EF4444] font-medium">Sensor Overhaul</span>
                      ) : (
                        <span className="text-[12px] text-[var(--workspace-success)] font-medium">Normal Ops</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3">
                      <Badge
                        variant="neutral"
                        className={cn(
                          "text-[12px]",
                          r.provenance === "REAL DATA"
                            ? "bg-[var(--workspace-soft)] text-[var(--workspace-success)] border-[var(--workspace-success)]"
                            : "bg-[#FEF3C7] text-[#B45309] border-[#B45309]"
                        )}
                      >
                        {r.provenance}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 px-2 text-[12px] text-[var(--workspace-ink)] hover:bg-[var(--workspace-tint)]/40"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRecord(r);
                        }}
                      >
                        Inspect <ChevronRight className="h-3 w-3 ml-0.5" />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
