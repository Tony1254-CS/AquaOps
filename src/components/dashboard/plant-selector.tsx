"use client";

import * as React from "react";
import { Building2, MapPin, ShieldCheck, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useAppStore } from "@/lib/store/app-store";
import { PLANTS_METADATA } from "@/lib/historical-data";
import { PlantKey } from "@/types";
import { cn } from "@/lib/utils";

export function PlantSelector() {
  const { selectedPlantId, setSelectedPlantId, addToast } = useAppStore();
  const meta = PLANTS_METADATA[selectedPlantId] || PLANTS_METADATA["Biological"];

  const handleSelect = (plantId: PlantKey) => {
    setSelectedPlantId(plantId);
    addToast({
      title: `Switched Facility: ${PLANTS_METADATA[plantId].shortName}`,
      description: `Loaded 48-month empirical dataset for ${PLANTS_METADATA[plantId].technology}.`,
      type: "info",
    });
  };

  return (
    <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-4 shadow-xs">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-[#F0F4F2] pb-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="flex items-center gap-1.5 text-sm font-bold text-[var(--workspace-ink)] uppercase tracking-wide">
              <Building2 className="h-4 w-4 text-[var(--workspace-accent)]" />
              {meta.name}
            </span>
            <Badge variant="emerald" className="bg-[var(--workspace-soft)] text-[var(--workspace-success)] text-[12px]">
              {meta.provenance}
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm text-[var(--workspace-muted)]">
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3 text-[var(--workspace-muted)]" />
              {meta.location}
            </span>
            <span>•</span>
            <span className="font-mono text-[var(--workspace-text)] font-medium">{meta.reportingPeriod}</span>
            <span>•</span>
            <span>{meta.totalRecords} Monthly Records</span>
          </div>
        </div>

        {/* 3-Plant Tab Selector */}
        <div className="flex flex-wrap items-center rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-canvas)] p-1 text-sm gap-1">
          {(["Biological", "CAS", "MBR-RO"] as const).map((pKey) => {
            const pMeta = PLANTS_METADATA[pKey];
            const isSelected = selectedPlantId === pKey;
            return (
              <button
                key={pKey}
                type="button"
                onClick={() => handleSelect(pKey)}
                className={cn(
                  "px-3 py-1.5 rounded-md font-medium transition-all text-sm flex items-center gap-1.5 cursor-pointer",
                  isSelected
                    ? "bg-[var(--workspace-ink)] text-white shadow-xs font-semibold"
                    : "text-[var(--workspace-muted)] hover:text-[var(--workspace-text)]"
                )}
                title={`Switch to ${pMeta.name}`}
              >
                <Layers className="h-3 w-3 opacity-80" />
                <span>{pMeta.shortName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Facility Operational Profile Bar */}
      <div className="mt-3 grid grid-cols-1 md:grid-cols-4 gap-3 text-sm">
        <div className="p-2.5 rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-canvas)]">
          <span className="text-[12px] text-[var(--workspace-muted)] uppercase font-mono block">Treatment Process</span>
          <span className="font-bold text-[var(--workspace-ink)] mt-0.5 block truncate" title={meta.technology}>
            {meta.technology}
          </span>
        </div>
        <div className="p-2.5 rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-canvas)]">
          <span className="text-[12px] text-[var(--workspace-muted)] uppercase font-mono block">Design Capacity</span>
          <span className="font-bold text-[var(--workspace-text)] font-mono mt-0.5 block">
            {meta.designCapacityM3Day.toLocaleString()} m³/day
          </span>
        </div>
        <div className="p-2.5 rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-canvas)]">
          <span className="text-[12px] text-[var(--workspace-muted)] uppercase font-mono block">Specific Energy Baseline</span>
          <span className="font-bold text-[#0F766E] font-mono mt-0.5 block">
            {meta.meanSpecificEnergy} kWh/m³
          </span>
        </div>
        <div className="p-2.5 rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-canvas)]">
          <span className="text-[12px] text-[var(--workspace-muted)] uppercase font-mono block">ECR 2023 Discharge Standard</span>
          <span className="font-bold text-[var(--workspace-success)] font-mono mt-0.5 block flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5" />
            {meta.effluentComplianceRate}% Schedule 12 Pass
          </span>
        </div>
      </div>
    </div>
  );
}
