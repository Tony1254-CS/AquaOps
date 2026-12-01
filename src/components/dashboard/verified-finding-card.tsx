"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  ArrowRight,
  AlertTriangle,
  Scale,
  BookOpen,
  HelpCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAppStore } from "@/lib/store/app-store";
import { VERIFIED_PHASE_01_FINDINGS } from "@/lib/historical-data";
import { cn } from "@/lib/utils";

export function VerifiedFindingCard() {
  const router = useRouter();
  const { selectedFindingId, setSelectedFindingId, setSelectedIncidentId, addToast } = useAppStore();

  const activeFinding =
    VERIFIED_PHASE_01_FINDINGS.find((f) => f.id === selectedFindingId) ||
    VERIFIED_PHASE_01_FINDINGS[0];

  const handleTestComparability = () => {
    addToast({
      title: "Opening Evidence Gate",
      description: `Evaluating comparability for ${activeFinding.targetMetric} measurement records.`,
      type: "info",
    });
    router.push("/data-studio");
  };

  const handleInvestigateWorkbench = () => {
    setSelectedIncidentId("inc-01");
    addToast({
      title: "Opening Counter-Evidence Workbench",
      description: `Aligning investigation matrix with ${activeFinding.findingCode}: ${activeFinding.title}`,
      type: "info",
    });
    router.push("/investigation?incidentId=inc-01");
  };

  return (
    <div className="rounded-xl border border-[#B9DED3] bg-gradient-to-br from-[#FFFFFF] to-[#F6F9F8] p-5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#E1EAE6] pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EAF2EF] text-[#174F49]">
            <Sparkles className="h-4 w-4 text-[#38AFA0]" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-bold text-[#174F49]">
                {activeFinding.findingCode}
              </span>
              <Badge variant="neutral" className="bg-[#EBF7F5] text-[#174F49] text-[9.5px]">
                {activeFinding.badge}
              </Badge>
              <Badge variant="emerald" className="bg-[#EDF7F2] text-[#27845F] text-[9.5px]">
                N = {activeFinding.sampleCount} VERIFIED
              </Badge>
            </div>
            <h3 className="text-sm font-bold text-[#174F49] mt-0.5">
              {activeFinding.title}
            </h3>
          </div>
        </div>

        {/* Finding Selector Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-auto">
          {VERIFIED_PHASE_01_FINDINGS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSelectedFindingId(f.id)}
              className={cn(
                "px-2.5 py-1 rounded text-[11px] font-mono transition-colors cursor-pointer",
                activeFinding.id === f.id
                  ? "bg-[#174F49] text-white font-bold"
                  : "bg-[#FFFFFF] border border-[#E1EAE6] text-[#71847E] hover:text-[#263B38]"
              )}
            >
              {f.findingCode}
            </button>
          ))}
        </div>
      </div>

      {/* Main Finding Evidence Body */}
      <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
        <div className="lg:col-span-2 space-y-3">
          <div className="p-3 rounded-lg border border-[#E1EAE6] bg-[#FFFFFF] space-y-1.5">
            <span className="text-[10px] uppercase font-mono text-[#71847E] block font-semibold">
              Empirical Observation & Metric Range
            </span>
            <p className="font-mono text-xs text-[#263B38] font-medium leading-relaxed">
              {activeFinding.observedValues}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-[#71847E]">
              <span>Period: <strong className="text-[#263B38]">{activeFinding.period}</strong></span>
              <span>•</span>
              <span>Plant: <strong className="text-[#263B38]">{activeFinding.plantId}</strong></span>
              <span>•</span>
              <span>Stat: <strong className="font-mono text-[#0F766E]">{activeFinding.correlationStatistic}</strong></span>
              <span>•</span>
              <span>Significance: <strong className="font-mono text-[#0F766E]">{activeFinding.significanceP}</strong></span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11.5px]">
            <div className="p-2.5 rounded-lg border border-[#E1EAE6] bg-[#F6F9F8] space-y-1">
              <span className="text-[10px] uppercase font-mono text-[#71847E] flex items-center gap-1 font-semibold">
                <BookOpen className="h-3 w-3 text-[#38AFA0]" />
                Statistical Formula & Source
              </span>
              <p className="font-mono text-[11px] text-[#263B38]">
                {activeFinding.formula}
              </p>
              <span className="text-[10px] text-[#71847E] block truncate" title={activeFinding.sourceReference}>
                {activeFinding.sourceReference}
              </span>
            </div>

            <div className="p-2.5 rounded-lg border border-[#E1EAE6] bg-[#F6F9F8] space-y-1">
              <span className="text-[10px] uppercase font-mono text-[#D69A36] flex items-center gap-1 font-semibold">
                <AlertTriangle className="h-3 w-3 text-[#D69A36]" />
                Scientific Boundary & Limitation
              </span>
              <p className="text-[11px] text-[#71847E] leading-normal">
                {activeFinding.limitations}
              </p>
            </div>
          </div>
        </div>

        {/* Practical Investigation Callout & CTAs */}
        <div className="rounded-lg border border-[#B9DED3] bg-[#EBF7F5] p-3.5 flex flex-col justify-between space-y-3">
          <div>
            <span className="text-[10px] uppercase font-mono font-bold text-[#174F49] flex items-center gap-1.5 mb-1.5">
              <HelpCircle className="h-3.5 w-3.5 text-[#38AFA0]" />
              Practical AquaOps Investigation Question
            </span>
            <p className="text-xs text-[#174F49] font-medium italic leading-relaxed">
              &ldquo;{activeFinding.investigationQuestion}&rdquo;
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t border-[#B9DED3]/60">
            <Button
              variant="primary"
              size="sm"
              onClick={handleInvestigateWorkbench}
              className="w-full justify-between"
            >
              <span>Investigate in Workbench (Screen 03)</span>
              <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleTestComparability}
              className="w-full justify-between text-xs"
            >
              <span className="flex items-center gap-1.5">
                <Scale className="h-3.5 w-3.5 text-[#38AFA0]" />
                Test in Evidence Gate (Screen 02)
              </span>
              <ArrowRight className="h-3.5 w-3.5 ml-1 text-[#71847E]" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
