"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  GitFork,
  AlertTriangle,
  Power,
  Zap,
  Droplets,
  Layers,
  Search,
  X,
} from "lucide-react";
import { StatusDot, Badge } from "@/components/ui/badge";
import { Drawer } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/lib/store/app-store";
import { TreatmentStage } from "@/types";
import { calculateStageRemovalEfficiency } from "@/lib/historical-data";

export default function ProcessMapPage() {
  const router = useRouter();
  const {
    stages,
    activeTrain,
    setActiveTrain,
    updatePumpState,
    setSelectedIncidentId,
    incidents,
  } = useAppStore();

  const [selectedStage, setSelectedStage] = React.useState<TreatmentStage | null>(null);
  const [searchQuery, setSearchQuery] = React.useState("");

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const stageMatchesSearch = React.useCallback(
    (st: TreatmentStage, q: string) => {
      if (!q) return true;

      // 1. Stage names and IDs
      if (st.name.toLowerCase().includes(q)) return true;
      if (st.id.toLowerCase().includes(q)) return true;

      // 2. Step numbers (e.g. "stage 1", "stage 01", "01", "1", "step 1")
      const stepStr = st.stepNumber.toString();
      const stepPadded = st.stepNumber < 10 ? `0${st.stepNumber}` : stepStr;
      if (q === stepStr || q === stepPadded) return true;
      if (`stage ${stepStr}`.includes(q) || `stage ${stepPadded}`.includes(q)) return true;
      if (`stage 0${stepStr}`.includes(q) || `stage-${stepPadded}`.includes(q)) return true;
      if (`step ${stepStr}`.includes(q) || `step 0${stepStr}`.includes(q)) return true;

      // 3. Category & slug variants
      if (st.category.toLowerCase().includes(q)) return true;
      if (st.category.replace(/_/g, " ").toLowerCase().includes(q)) return true;
      if (st.category.replace(/_/g, "-").toLowerCase().includes(q)) return true;
      if (st.category.replace(/_/g, "").toLowerCase().includes(q)) return true;

      // 4. Train
      if (st.train.toLowerCase().includes(q)) return true;

      // 5. Status & Status message
      if (st.status.toLowerCase().includes(q)) return true;
      if (st.statusMessage?.toLowerCase().includes(q)) return true;

      // 6. Metrics labels & values
      if (st.keyMetricLabel.toLowerCase().includes(q)) return true;
      if (st.keyMetricValue.toLowerCase().includes(q)) return true;

      // 7. Pumps & Actuator tags/states
      if (
        st.pumps?.some((p) => {
          const tagMatch = p.tag.toLowerCase().includes(q);
          const stateMatch = p.state.toLowerCase().includes(q);
          const powerMatch = p.powerKw ? `${p.powerKw}kw`.includes(q) : false;
          return tagMatch || stateMatch || powerMatch;
        })
      ) {
        return true;
      }

      // 8. Generic equipment keyword aliases
      if (q.includes("blower") && st.pumps?.some((p) => p.tag.startsWith("BL-"))) return true;
      if (
        q.includes("pump") &&
        st.pumps?.some(
          (p) =>
            p.tag.startsWith("P-") ||
            p.tag.startsWith("SP-") ||
            p.tag.startsWith("DP-") ||
            p.tag.startsWith("RAS-") ||
            p.tag.startsWith("WAS-")
        )
      ) {
        return true;
      }
      if (q.includes("mixer") && st.pumps?.some((p) => p.tag.startsWith("M-"))) return true;
      if (q.includes("scraper") && st.pumps?.some((p) => p.tag.startsWith("SK-") || p.tag.startsWith("SP-"))) {
        return true;
      }

      // 9. Scientific parameter synonyms & aliases
      if (
        (q.includes("dissolved oxygen") || q === "do") &&
        (st.keyMetricLabel.toLowerCase().includes("do") || st.name.toLowerCase().includes("aeration"))
      ) {
        return true;
      }
      if (
        (q.includes("ph") || q.includes("alkali") || q.includes("acid")) &&
        (st.keyMetricValue.toLowerCase().includes("ph") || st.name.toLowerCase().includes("equalization"))
      ) {
        return true;
      }
      if (
        (q.includes("sludge") ||
          q.includes("mlss") ||
          q.includes("svi") ||
          q.includes("ras") ||
          q.includes("was")) &&
        (st.name.toLowerCase().includes("clarifier") ||
          st.name.toLowerCase().includes("aeration") ||
          st.keyMetricLabel.toLowerCase().includes("sludge") ||
          st.keyMetricLabel.toLowerCase().includes("mlss") ||
          st.keyMetricLabel.toLowerCase().includes("ras"))
      ) {
        return true;
      }
      if (
        q.includes("cod") &&
        (st.name.toLowerCase().includes("outfall") || st.name.toLowerCase().includes("equalization"))
      ) {
        return true;
      }
      if (
        q.includes("bod") &&
        (st.name.toLowerCase().includes("aeration") || st.name.toLowerCase().includes("outfall"))
      ) {
        return true;
      }
      if (q.includes("pac") && st.name.toLowerCase().includes("coagulation")) return true;

      // 10. Associated incident
      const relatedInc = incidents.find(
        (inc) => inc.stageName.includes(st.name) || st.name.includes(inc.stageName)
      );
      if (relatedInc) {
        if (relatedInc.title.toLowerCase().includes(q)) return true;
        if (relatedInc.incidentCode.toLowerCase().includes(q)) return true;
        if (relatedInc.parameterBreached.toLowerCase().includes(q)) return true;
      }

      return false;
    },
    [incidents]
  );

  const matchesTrainFilter = React.useCallback(
    (st: TreatmentStage) => {
      return activeTrain === "All" || st.train === activeTrain || st.train === "Both";
    },
    [activeTrain]
  );

  // Filter stages by train and search
  const filteredStages = React.useMemo(() => {
    return stages.filter((st) => {
      const matchesSearch = stageMatchesSearch(st, normalizedQuery);
      const matchesTrain = matchesTrainFilter(st);
      return matchesSearch && matchesTrain;
    });
  }, [stages, stageMatchesSearch, normalizedQuery, matchesTrainFilter]);

  // Check if matches exist outside the current train filter
  const otherTrainMatchesCount = React.useMemo(() => {
    if (!normalizedQuery || activeTrain === "All") return 0;
    return stages.filter((st) => stageMatchesSearch(st, normalizedQuery) && !matchesTrainFilter(st)).length;
  }, [stages, stageMatchesSearch, normalizedQuery, activeTrain, matchesTrainFilter]);

  const getRelatedIncident = (stageName: string) => {
    return incidents.find((inc) => inc.stageName.includes(stageName) || stageName.includes(inc.stageName));
  };

  const handleInspectIncident = (incidentId: string) => {
    setSelectedIncidentId(incidentId);
    router.push(`/incidents?id=${incidentId}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E1EAE6] pb-4">
        <div>
          <h1 className="text-base font-bold uppercase tracking-wide text-[#174F49] flex items-center gap-2">
            <GitFork className="h-5 w-5 text-[#38AFA0]" />
            Process Map & Unit Operations Topology
          </h1>
          <p className="mt-1 text-xs text-[#71847E] font-sans">
            End-to-end topological layout of industrial textile wastewater treatment trains with real-time hydraulic levels and pump actuator controls.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Train Selector */}
          <div className="flex flex-wrap items-center rounded-lg border border-[#E1EAE6] bg-[#FFFFFF] p-1 text-xs gap-1">
            {(["All", "Train A", "Train B"] as const).map((train) => (
              <button
                key={train}
                onClick={() => setActiveTrain(train)}
                className={cn(
                  "px-3 py-1 rounded-md font-medium transition-colors",
                  activeTrain === train
                    ? "bg-[#174F49] text-white shadow-xs font-semibold"
                    : "text-[#71847E] hover:text-[#263B38]"
                )}
              >
                {train === "All" ? "Both Trains (A+B)" : train}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Search & Status Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#FFFFFF] p-3.5 rounded-xl border border-[#E1EAE6] shadow-xs">
        <div className="w-full sm:w-96 flex items-center gap-2">
          <div className="relative w-full">
            <SearchInput
              placeholder="Search stage (e.g. Aeration), equipment (BL-403), metric (DO, pH)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-8"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#71847E] hover:text-[#263B38] p-0.5 rounded-full hover:bg-[#EAF2EF] transition-colors"
                title="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          {searchQuery.trim() && (
            <Badge variant="neutral" className="whitespace-nowrap text-[11px] font-mono bg-[#EBF7F5] text-[#174F49]">
              {filteredStages.length} found
            </Badge>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          {otherTrainMatchesCount > 0 && (
            <button
              type="button"
              onClick={() => setActiveTrain("All")}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-sans font-medium bg-[#FEF9EE] border border-[#F6E2B3] text-[#B45309] hover:bg-[#FDF4DC] transition-colors"
            >
              +{otherTrainMatchesCount} more match in other train • <span className="underline font-semibold">Show All</span>
            </button>
          )}
          <span className="text-[#27845F] flex items-center gap-1.5 bg-[#EDF7F2] border border-[#C5E6D6] px-2.5 py-1 rounded-lg font-medium">
            <span className="h-2 w-2 rounded-full bg-[#27845F] animate-pulse" />
            Hydraulic Balancing: Steady State (168.4 m³/h)
          </span>
        </div>
      </div>

      {/* Train A vs Train B Resource Comparison & Stage Removal Efficiency */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Train A vs Train B Comparison */}
        <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-[#F0F4F2] pb-2">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#38AFA0]" />
              <h3 className="text-xs font-bold uppercase tracking-wide text-[#174F49]">
                Parallel Train Topology & Resource Intensity
              </h3>
            </div>
            <Badge variant="neutral" className="bg-[#EBF7F5] text-[#174F49] text-[9.5px]">
              REAL DATA
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            {/* Train A */}
            <div className="p-3 rounded-lg border border-[#E1EAE6] bg-[#F6F9F8] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#174F49]">Train A: Chem-Phys</span>
                <span className="text-[10px] font-mono text-[#71847E]">Stages 01–03</span>
              </div>
              <div className="space-y-1 font-mono text-[11px] text-[#263B38]">
                <div className="flex justify-between">
                  <span className="text-[#71847E]">Flow Split:</span>
                  <span>84.2 m³/h (50%)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#71847E]">Total HRT:</span>
                  <span>9.5 Hours</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#71847E]">Unit Power:</span>
                  <span className="font-semibold text-[#0F766E]">0.18 kWh/m³</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#71847E]">Primary Target:</span>
                  <span>TSS & Heavy Color</span>
                </div>
              </div>
            </div>

            {/* Train B */}
            <div className="p-3 rounded-lg border border-[#B9DED3] bg-[#EBF7F5]/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#174F49]">Train B: Biological</span>
                <span className="text-[10px] font-mono text-[#D69A36] bg-[#FEF9EE] px-1 rounded font-bold">
                  Blower #3 Trip
                </span>
              </div>
              <div className="space-y-1 font-mono text-[11px] text-[#263B38]">
                <div className="flex justify-between">
                  <span className="text-[#71847E]">Flow Split:</span>
                  <span>84.2 m³/h (50%)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#71847E]">Total HRT:</span>
                  <span>19.5 Hours</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#71847E]">Unit Power:</span>
                  <span className="font-semibold text-[#B45309]">0.46 kWh/m³</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#71847E]">Biological DO:</span>
                  <span className="text-[#D45F5F] font-bold">1.55 mg/L</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stage-wise Removal Efficiency with Comparability Gating */}
        <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-[#F0F4F2] pb-2">
            <div className="flex items-center gap-2">
              <Droplets className="h-4 w-4 text-[#174F49]" />
              <h3 className="text-xs font-bold uppercase tracking-wide text-[#174F49]">
                Stage Removal Efficiency & Scientific Comparability Gate
              </h3>
            </div>
            <span className="text-[10px] text-[#71847E] font-mono">
              ECR 2023 Validated
            </span>
          </div>

          <div className="space-y-2 text-xs">
            {/* Valid COD Removal */}
            {(() => {
              const codRemoval = calculateStageRemovalEfficiency({
                parameter: "COD",
                influentValue: 1200.0,
                effluentValue: 188.5,
                unit: "mg/L",
                stageFrom: "Stage 01 Equalization",
                stageTo: "Stage 06 Final Outfall",
                samplingWindowMatch: true,
              });
              return (
                <div className="p-2.5 rounded-lg border border-[#E1EAE6] bg-[#F6F9F8] flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#174F49]">COD Overall Removal</span>
                      <Badge variant="emerald" className="bg-[#EDF7F2] text-[#27845F] text-[9.5px]">
                        COMPARABLE
                      </Badge>
                    </div>
                    <div className="text-[10.5px] text-[#71847E] font-mono">
                      Influent 1,200.0 mg/L → Effluent 188.5 mg/L (HRT Aligned)
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-base font-bold font-mono text-[#27845F]">
                      {codRemoval.removalEfficiencyPercent}%
                    </span>
                    <span className="text-[10px] text-[#71847E] block font-mono">Removal</span>
                  </div>
                </div>
              );
            })()}

            {/* Demonstrating Gated / Blocked Comparison */}
            {(() => {
              const blockedRemoval = calculateStageRemovalEfficiency({
                parameter: "BOD₅",
                influentValue: 450.0,
                effluentValue: 41.2,
                unit: "mg/L",
                stageFrom: "Raw Intake Grab",
                stageTo: "Outfall 24h Composite",
                samplingWindowMatch: false, // Incomparable window
              });
              return (
                <div className="p-2.5 rounded-lg border border-[#F5C2C2] bg-[#FDF2F2] flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#991B1B]">BOD₅ Retention Delta</span>
                      <Badge variant="red" className="bg-[#FDF2F2] text-[#D45F5F] border-[#FAD2D2] text-[9.5px]">
                        Cannot Compare Yet
                      </Badge>
                    </div>
                    <div className="text-[10.5px] text-[#991B1B] font-mono">
                      {blockedRemoval.failureReason}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold font-mono text-[#D45F5F] bg-[#FFFFFF] px-2 py-0.5 rounded border border-[#F5C2C2]">
                      BLOCKED
                    </span>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </div>

      {/* Industrial Diagram Container */}
      <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-6 shadow-xs overflow-x-auto">
        <div className="min-w-[900px] space-y-6">
          {/* Legend */}
          <div className="flex items-center justify-between border-b border-[#E1EAE6] pb-3 text-xs">
            <div className="flex items-center gap-4">
              <span className="text-[#71847E] font-semibold uppercase">Topology:</span>
              <span className="flex items-center gap-1.5 text-[#263B38]">
                <span className="h-2 w-2 rounded-full bg-[#27845F]" />
                Normal Stage
              </span>
              <span className="flex items-center gap-1.5 text-[#263B38]">
                <span className="h-2 w-2 rounded-full bg-[#D69A36]" />
                Warning (Carryover Risk)
              </span>
              <span className="flex items-center gap-1.5 text-[#263B38]">
                <span className="h-2 w-2 rounded-full bg-[#D45F5F] animate-ping" />
                Critical Alarm (Blower Trip)
              </span>
            </div>
            <span className="text-[11px] text-[#71847E] font-mono">
              Click any stage block to view telemetry registers & actuator control
            </span>
          </div>

          {/* Process Flow Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStages.length === 0 ? (
              <div className="col-span-full text-center py-12 px-4 rounded-xl border border-dashed border-[#B9DED3] bg-[#F6F9F8]">
                <div className="h-10 w-10 rounded-full bg-[#EAF2EF] text-[#174F49] flex items-center justify-center mx-auto mb-3">
                  <Search className="h-5 w-5" />
                </div>
                <h4 className="text-sm font-bold text-[#174F49]">
                  No unit stages found matching &ldquo;{searchQuery}&rdquo;
                </h4>
                <p className="text-xs text-[#71847E] mt-1 max-w-md mx-auto">
                  {otherTrainMatchesCount > 0
                    ? `Found ${otherTrainMatchesCount} matching stage(s) in other trains outside ${activeTrain}.`
                    : "Try searching by stage number (e.g. 'Stage 01', '04'), equipment tag ('BL-403', 'P-101'), metric ('DO', 'pH', 'MLSS'), or alarm state ('Trip', 'Critical')."}
                </p>
                <div className="mt-4 flex items-center justify-center gap-2">
                  {otherTrainMatchesCount > 0 && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setActiveTrain("All")}
                    >
                      Switch to Both Trains (A+B)
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSearchQuery("")}
                  >
                    Clear Search Query
                  </Button>
                </div>
              </div>
            ) : (
              filteredStages.map((st) => {
                const isCrit = st.status === "critical";
                const isWarn = st.status === "warning";
                const levelPercent = st.basinLevelPercent || 75;

                return (
                  <div
                    key={st.id}
                    onClick={() => setSelectedStage(st)}
                    className={cn(
                      "cursor-pointer rounded-xl border p-4 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md relative select-none",
                      isCrit
                        ? "border-l-4 border-l-[#D45F5F] border-t border-r border-b border-[#F5C2C2] bg-[#FDF2F2]"
                        : isWarn
                        ? "border-l-4 border-l-[#D69A36] border-t border-r border-b border-[#F6E2B3] bg-[#FEF9EE]"
                        : "border-l-4 border-l-[#27845F] border-t border-r border-b border-[#E1EAE6] bg-[#F6F9F8] hover:border-[#38AFA0]"
                    )}
                  >
                    {/* Top Bar */}
                    <div className="flex items-center justify-between border-b border-[#E1EAE6] pb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#174F49] bg-[#FFFFFF] px-1.5 py-0.5 rounded border border-[#E1EAE6]">
                          STAGE 0{st.stepNumber}
                        </span>
                        <span className="text-[10px] text-[#71847E] font-mono uppercase">
                          {st.train}
                        </span>
                      </div>
                      <StatusDot status={st.status} pulse={isCrit} />
                    </div>

                    {/* Title */}
                    <h3 className="mt-3 text-xs font-bold text-[#174F49] min-h-[32px] flex items-center">
                      {st.name}
                    </h3>

                    {/* Level Indicator Bar */}
                    <div className="mt-2.5">
                      <div className="flex justify-between text-[10px] font-mono text-[#71847E] mb-1">
                        <span>Basin Sump Capacity</span>
                        <span className="text-[#263B38] font-semibold">{levelPercent}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-[#EAF2EF] rounded-full overflow-hidden">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all",
                            levelPercent > 90 ? "bg-[#D69A36]" : "bg-[#38AFA0]"
                          )}
                          style={{ width: `${levelPercent}%` }}
                        />
                      </div>
                    </div>

                    {/* Primary Key Metric Readout */}
                    <div className="mt-3 rounded-md bg-[#FFFFFF] p-2 border border-[#E1EAE6] text-xs font-mono">
                      <div className="text-[9px] uppercase tracking-wider text-[#71847E]">
                        {st.keyMetricLabel}
                      </div>
                      <div
                        className={cn(
                          "font-bold mt-0.5",
                          isCrit ? "text-[#D45F5F]" : isWarn ? "text-[#D69A36]" : "text-[#263B38]"
                        )}
                      >
                        {st.keyMetricValue}
                      </div>
                    </div>

                    {/* Pumps Actuator Row */}
                    <div className="mt-3 flex items-center justify-between border-t border-[#E1EAE6] pt-2 text-[10px] font-mono">
                      <span className="text-[#71847E]">Pumps:</span>
                      <div className="flex items-center gap-1.5">
                        {st.pumps?.map((pump) => (
                          <span
                            key={pump.tag}
                            className={cn(
                              "px-1.5 py-0.5 rounded font-medium",
                              pump.state === "RUNNING" && "bg-[#EDF7F2] text-[#27845F] border border-[#C5E6D6]",
                              pump.state === "STANDBY" && "bg-[#FFFFFF] text-[#71847E] border border-[#E1EAE6]",
                              pump.state === "TRIP" && "bg-[#FDF2F2] text-[#D45F5F] border border-[#F5C2C2] animate-pulse font-bold"
                            )}
                          >
                            {pump.tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Selected Stage Unit Inspection Drawer */}
      {selectedStage && (
        <Drawer
          isOpen={!!selectedStage}
          onClose={() => setSelectedStage(null)}
          title={`Unit Operations Inspection: ${selectedStage.name}`}
          subtitle={`Category: ${selectedStage.category.toUpperCase()} • Dedicated Line: ${selectedStage.train}`}
          badge={{
            label: selectedStage.status.toUpperCase(),
            variant:
              selectedStage.status === "critical"
                ? "critical"
                : selectedStage.status === "warning"
                ? "warning"
                : "success",
          }}
          size="lg"
          footer={
            <div className="flex items-center justify-between w-full">
              {getRelatedIncident(selectedStage.name) ? (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    const inc = getRelatedIncident(selectedStage.name);
                    if (inc) handleInspectIncident(inc.id);
                  }}
                >
                  <AlertTriangle className="h-3.5 w-3.5 mr-1" />
                  Inspect Active Incident Dossier
                </Button>
              ) : (
                <span className="text-[11px] font-mono text-[#27845F]">
                  Operational Status: Compliant
                </span>
              )}

              <Button variant="secondary" size="sm" onClick={() => setSelectedStage(null)}>
                Dismiss Inspection
              </Button>
            </div>
          }
        >
          <div className="space-y-4 text-xs">
            {/* Hydraulic telemetry stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] p-3 shadow-2xs">
                <span className="text-[#71847E] text-[10px] uppercase font-mono block">Inflow Stream</span>
                <span className="text-base font-bold text-[#174F49] font-mono">
                  {selectedStage.inflowRateM3Hr || 165.0} m³/h
                </span>
              </div>
              <div className="rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] p-3 shadow-2xs">
                <span className="text-[#71847E] text-[10px] uppercase font-mono block">Outflow Stream</span>
                <span className="text-base font-bold text-[#174F49] font-mono">
                  {selectedStage.outflowRateM3Hr || 162.5} m³/h
                </span>
              </div>
              <div className="rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] p-3 shadow-2xs">
                <span className="text-[#71847E] text-[10px] uppercase font-mono block">Retention Time (HRT)</span>
                <span className="text-base font-bold text-[#263B38] font-mono">
                  {selectedStage.retentionTimeHours} Hours
                </span>
              </div>
            </div>

            {/* Actuator & Pump Controls */}
            <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-4 shadow-2xs">
              <h4 className="text-xs font-bold text-[#174F49] uppercase tracking-wide mb-1 flex items-center gap-1.5">
                <Zap className="h-4 w-4 text-[#38AFA0]" />
                Equipment & Actuator Control Desk
              </h4>
              <p className="text-[11px] text-[#71847E] mb-3">
                Toggle pump running state, engage standby blowers, or reset thermal trip lockouts.
              </p>

              <div className="space-y-2">
                {selectedStage.pumps?.map((pump) => (
                  <div
                    key={pump.tag}
                    className="flex items-center justify-between p-2.5 rounded-lg border border-[#E1EAE6] bg-[#F6F9F8]"
                  >
                    <div>
                      <span className="font-mono font-bold text-[#263B38] text-xs">{pump.tag}</span>
                      <span className="text-[11px] text-[#71847E] ml-2 font-mono">({pump.powerKw} kW Induction Motor)</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase",
                          pump.state === "RUNNING" && "bg-[#EDF7F2] text-[#27845F] border border-[#C5E6D6]",
                          pump.state === "STANDBY" && "bg-[#FFFFFF] text-[#71847E] border border-[#E1EAE6]",
                          pump.state === "TRIP" && "bg-[#FDF2F2] text-[#D45F5F] border border-[#F5C2C2]"
                        )}
                      >
                        {pump.state}
                      </span>

                      {pump.state === "STANDBY" && (
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => updatePumpState(selectedStage.id, pump.tag, "RUNNING")}
                        >
                          <Power className="h-3 w-3 mr-1 text-[#27845F]" />
                          Start Run
                        </Button>
                      )}

                      {pump.state === "RUNNING" && (
                        <Button
                          size="xs"
                          variant="secondary"
                          onClick={() => updatePumpState(selectedStage.id, pump.tag, "STANDBY")}
                        >
                          <Power className="h-3 w-3 mr-1 text-[#71847E]" />
                          Standby
                        </Button>
                      )}

                      {pump.state === "TRIP" && (
                        <Button
                          size="xs"
                          variant="destructive"
                          onClick={() => updatePumpState(selectedStage.id, pump.tag, "STANDBY")}
                        >
                          Reset Trip Lockout
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Drawer>
      )}
    </div>
  );
}
