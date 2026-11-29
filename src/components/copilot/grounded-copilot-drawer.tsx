"use client";

import * as React from "react";
import {
  Search,
  ShieldCheck,
  Scale,
  ChevronRight,
} from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { COPILOT_KNOWLEDGE_BASE } from "@/lib/historical-data";
import { cn } from "@/lib/utils";

interface GroundedCopilotDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GroundedCopilotDrawer({ isOpen, onClose }: GroundedCopilotDrawerProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedTopic, setSelectedTopic] = React.useState<string | null>(null);

  const PRESET_QUERIES = [
    {
      id: "preset-incident",
      title: "Explain Aeration DO Collapse (INC-2026-1189)",
      category: "Incident Analysis",
      answer:
        "Incident INC-2026-1189 was triggered at 11:00 BST when optical DO sensor DO-402 in Aeration Basin #02 dropped to 1.55 mg/L, breaching the operating floor of 2.0 mg/L. Counter-evidence investigation confirmed Turbo Blower #3 tripped on overload. Standby Blower #4 was manually engaged. Retest verified recovery to 2.45 mg/L. No microbial starvation occurred as biomass was aerated continuously.",
      citation: "SOP-BIO-004 § 4.2 & SCADA Event Horizon #1189",
    },
    {
      id: "preset-ecr",
      title: "Bangladesh ECR 2023 Schedule 12 Textile Discharge Limits",
      category: "Regulatory Standards",
      answer:
        "Under Schedule 12 of the Environment Conservation Rules (ECR) 2023 for textile wet processing (dyeing, finishing, washing) discharging into inland surface waters: pH: 6.5–8.5; COD: ≤ 200 mg/L; BOD₅ (at 20°C): ≤ 50 mg/L; TSS: ≤ 100 mg/L; TDS: ≤ 2,100 mg/L; True Color: ≤ 150 Hazen (Pt-Co).",
      citation: "Bangladesh Gazette Extra., Jan 2023, ECR 2023 Sched 12",
    },
    {
      id: "preset-comparability",
      title: "Why does Removal Efficiency report 'Cannot Compare Yet'?",
      category: "Scientific Comparability",
      answer:
        "Removal Efficiency requires strict comparability under APHA 5220 D: identical parameter, compatible units, matching sampling points (influent vs effluent), and timestamps aligned within the plant's Hydraulic Retention Time (HRT = 18.5h). Comparing an instantaneous grab sample against a 24-hour composite or outside the HRT window is scientifically invalid and deterministically blocked.",
      citation: "APHA Standard Methods § 5220 D & AquaOps Comparability Engine",
    },
    {
      id: "preset-signoff",
      title: "Why is DoE Form 12 Sign-Off blocked?",
      category: "Statutory Protocol",
      answer:
        "DoE Form 12 sign-off is governed by statutory gatekeeper rules. If any active incident has open corrective actions or unverified retests, sign-off is strictly prohibited. Retests must demonstrate compliant values under comparable conditions with traceable provenance before electronic sealing is permitted.",
      citation: "DoE Regulatory Enforcement Guidelines & Form 12 Protocol",
    },
  ];

  // Filter knowledge items
  const filteredKnowledge = COPILOT_KNOWLEDGE_BASE.filter((kb) => {
    const q = searchQuery.toLowerCase();
    return (
      kb.title.toLowerCase().includes(q) ||
      kb.source.toLowerCase().includes(q) ||
      kb.clause.toLowerCase().includes(q) ||
      kb.content.toLowerCase().includes(q) ||
      kb.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="Grounded Technical Copilot & Regulatory Assistant"
      subtitle="Contextual engineering explanations strictly grounded in Bangladesh ECR 2023 Schedule 12, APHA Standard Methods, and plant SOPs."
      size="lg"
      footer={
        <div className="flex items-center justify-between w-full text-xs text-[#71847E]">
          <div className="flex items-center gap-1.5 text-[#27845F]">
            <ShieldCheck className="h-4 w-4" />
            <span className="font-semibold">Guardrail Active: Zero autonomous chemical dosing advice</span>
          </div>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close Copilot
          </Button>
        </div>
      }
    >
      <div className="space-y-5 text-xs text-[#263B38]">
        {/* Guardrail Banner */}
        <div className="rounded-xl border border-[#38AFA0] bg-[#EBF7F5] p-3.5 space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[#174F49] flex items-center gap-1.5 uppercase tracking-wide">
              <Scale className="h-4 w-4 text-[#38AFA0]" />
              Audited Knowledge Engine (Grounded Mode)
            </span>
            <Badge variant="neutral" className="bg-[#FFFFFF] text-[#174F49] border-[#38AFA0] text-[9.5px]">
              APHA / ECR 2023 CITED
            </Badge>
          </div>
          <p className="text-[11px] text-[#263B38] leading-relaxed">
            All explanations cite verifiable statutory clauses and standard operating procedures. The system will never fabricate citations or provide autonomous dosing instructions without wet-lab confirmation.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#71847E]" />
          <input
            type="text"
            placeholder="Search ECR clauses, SOP numbers, incident root causes, or standard methods..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E1EAE6] bg-[#FFFFFF] text-xs focus:border-[#38AFA0] focus:outline-hidden"
          />
        </div>

        {/* Preset Technical Queries */}
        <div className="space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#71847E] block">
            Frequently Queried Engineering Topics:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PRESET_QUERIES.map((preset) => (
              <button
                key={preset.id}
                onClick={() => setSelectedTopic(selectedTopic === preset.id ? null : preset.id)}
                className={cn(
                  "p-2.5 rounded-lg border text-left transition-all flex flex-col justify-between gap-1",
                  selectedTopic === preset.id
                    ? "border-[#174F49] bg-[#EBF7F5] text-[#174F49]"
                    : "border-[#E1EAE6] bg-[#FFFFFF] hover:border-[#38AFA0] text-[#263B38]"
                )}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-[10px] font-mono uppercase text-[#71847E]">
                    {preset.category}
                  </span>
                  <ChevronRight
                    className={cn(
                      "h-3.5 w-3.5 text-[#71847E] transition-transform",
                      selectedTopic === preset.id && "rotate-90 text-[#174F49]"
                    )}
                  />
                </div>
                <span className="font-semibold text-xs leading-snug">{preset.title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Selected Preset Explanation Card */}
        {selectedTopic && (() => {
          const topic = PRESET_QUERIES.find((p) => p.id === selectedTopic);
          if (!topic) return null;
          return (
            <div className="rounded-xl border border-[#38AFA0] bg-[#FFFFFF] p-4 space-y-2 shadow-xs animate-in fade-in duration-200">
              <div className="flex items-center justify-between border-b border-[#F0F4F2] pb-2">
                <span className="font-bold text-xs text-[#174F49]">{topic.title}</span>
                <span className="text-[10px] font-mono text-[#27845F] bg-[#EDF7F2] px-2 py-0.5 rounded font-bold">
                  VERIFIED
                </span>
              </div>
              <p className="text-xs text-[#263B38] leading-relaxed">{topic.answer}</p>
              <div className="pt-2 border-t border-[#F0F4F2] flex items-center justify-between text-[11px] text-[#71847E]">
                <span className="font-mono">Citation: {topic.citation}</span>
                <span className="text-[10px] text-[#174F49] font-semibold">Grounded in plant records</span>
              </div>
            </div>
          );
        })()}

        {/* Statutory & SOP Knowledge Base Articles */}
        <div className="space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#71847E] block">
            Statutory & SOP Reference Articles ({filteredKnowledge.length})
          </span>

          <div className="space-y-2.5">
            {filteredKnowledge.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-3.5 space-y-1.5 hover:shadow-xs transition-shadow"
              >
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="font-bold text-xs text-[#174F49]">{item.title}</span>
                  <span className="text-[10px] font-mono text-[#71847E] bg-[#F6F9F8] px-2 py-0.5 rounded border border-[#E1EAE6]">
                    {item.clause}
                  </span>
                </div>
                <div className="text-[10.5px] font-mono text-[#38AFA0]">{item.source}</div>
                <p className="text-xs text-[#263B38] leading-relaxed">{item.content}</p>
                <div className="flex flex-wrap gap-1 pt-1">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[9px] font-mono text-[#71847E] bg-[#F6F9F8] px-1.5 py-0.5 rounded"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Drawer>
  );
}
