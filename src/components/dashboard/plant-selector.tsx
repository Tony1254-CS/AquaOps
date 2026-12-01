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
    <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-4 shadow-xs">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-[#F0F4F2] pb-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="flex items-center gap-1.5 text-xs font-bold text-[#174F49] uppercase tracking-wide">
              <Building2 className="h-4 w-4 text-[#38AFA0]" />
              {meta.name}
            </span>
            <Badge variant="emerald" className="bg-[#EDF7F2] text-[#27845F] text-[9.5px]">
              {meta.provenance}
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#71847E]">
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3 text-[#71847E]" />
              {meta.location}
            </span>
            <span>•</span>
            <span className="font-mono text-[#263B38] font-medium">{meta.reportingPeriod}</span>
            <span>•</span>
            <span>{meta.totalRecords} Monthly Records</span>
          </div>
        </div>

        {/* 3-Plant Tab Selector */}
        <div className="flex flex-wrap items-center rounded-lg border border-[#E1EAE6] bg-[#F6F9F8] p-1 text-xs gap-1">
          {(["Biological", "CAS", "MBR-RO"] as const).map((pKey) => {
            const pMeta = PLANTS_METADATA[pKey];
            const isSelected = selectedPlantId === pKey;
            return (
              <button
                key={pKey}
                type="button"
                onClick={() => handleSelect(pKey)}
                className={cn(
                  "px-3 py-1.5 rounded-md font-medium transition-all text-xs flex items-center gap-1.5 cursor-pointer",
                  isSelected
                    ? "bg-[#174F49] text-white shadow-xs font-semibold"
                    : "text-[#71847E] hover:text-[#263B38]"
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
      <div className="mt-3 grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
        <div className="p-2.5 rounded-lg border border-[#E1EAE6] bg-[#F6F9F8]">
          <span className="text-[10px] text-[#71847E] uppercase font-mono block">Treatment Process</span>
          <span className="font-bold text-[#174F49] mt-0.5 block truncate" title={meta.technology}>
            {meta.technology}
          </span>
        </div>
        <div className="p-2.5 rounded-lg border border-[#E1EAE6] bg-[#F6F9F8]">
          <span className="text-[10px] text-[#71847E] uppercase font-mono block">Design Capacity</span>
          <span className="font-bold text-[#263B38] font-mono mt-0.5 block">
            {meta.designCapacityM3Day.toLocaleString()} m³/day
          </span>
        </div>
        <div className="p-2.5 rounded-lg border border-[#E1EAE6] bg-[#F6F9F8]">
          <span className="text-[10px] text-[#71847E] uppercase font-mono block">Specific Energy Baseline</span>
          <span className="font-bold text-[#0F766E] font-mono mt-0.5 block">
            {meta.meanSpecificEnergy} kWh/m³
          </span>
        </div>
        <div className="p-2.5 rounded-lg border border-[#E1EAE6] bg-[#F6F9F8]">
          <span className="text-[10px] text-[#71847E] uppercase font-mono block">ECR 2023 Discharge Standard</span>
          <span className="font-bold text-[#27845F] font-mono mt-0.5 block flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5" />
            {meta.effluentComplianceRate}% Schedule 12 Pass
          </span>
        </div>
      </div>
    </div>
  );
}
