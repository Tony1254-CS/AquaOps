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
      title: "Why is verification blocked?",
      category: "Review workflow",
      answer:
        "The demo keeps verification incomplete while corrective actions or required retests remain open. A reviewer checks comparable follow-up evidence and traceable sources before recording an outcome. This example does not issue a regulatory certificate.",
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
        <div className="flex items-center justify-between w-full text-sm text-[var(--workspace-muted)]">
          <div className="flex items-center gap-1.5 text-[var(--workspace-success)]">
            <ShieldCheck className="h-4 w-4" />
            <span className="font-semibold">Guardrail Active: Zero autonomous chemical dosing advice</span>
          </div>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close Copilot
          </Button>
        </div>
      }
    >
      <div className="space-y-5 text-sm text-[var(--workspace-text)]">
        {/* Guardrail Banner */}
        <div className="rounded-xl border border-[var(--workspace-accent)] bg-[var(--workspace-soft)] p-3.5 space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[var(--workspace-ink)] flex items-center gap-1.5 uppercase tracking-wide">
              <Scale className="h-4 w-4 text-[var(--workspace-accent)]" />
              Audited Knowledge Engine (Grounded Mode)
            </span>
            <Badge variant="neutral" className="bg-[var(--workspace-surface)] text-[var(--workspace-ink)] border-[var(--workspace-accent)] text-[12px]">
              APHA / ECR 2023 CITED
            </Badge>
          </div>
          <p className="text-[12px] text-[var(--workspace-text)] leading-relaxed">
            All explanations cite verifiable statutory clauses and standard operating procedures. The system will never fabricate citations or provide autonomous dosing instructions without wet-lab confirmation.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--workspace-muted)]" />
          <input
            type="text"
            placeholder="Search ECR clauses, SOP numbers, incident root causes, or standard methods..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-surface)] text-sm focus:border-[var(--workspace-accent)] focus:outline-hidden"
          />
        </div>

        {/* Preset Technical Queries */}
        <div className="space-y-2">
          <span className="text-[12px] font-bold uppercase tracking-wider text-[var(--workspace-muted)] block">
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
                    ? "border-[var(--workspace-ink)] bg-[var(--workspace-soft)] text-[var(--workspace-ink)]"
                    : "border-[var(--workspace-border)] bg-[var(--workspace-surface)] hover:border-[var(--workspace-accent)] text-[var(--workspace-text)]"
                )}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-[12px] font-mono uppercase text-[var(--workspace-muted)]">
                    {preset.category}
                  </span>
                  <ChevronRight
                    className={cn(
                      "h-3.5 w-3.5 text-[var(--workspace-muted)] transition-transform",
                      selectedTopic === preset.id && "rotate-90 text-[var(--workspace-ink)]"
                    )}
                  />
                </div>
                <span className="font-semibold text-sm leading-snug">{preset.title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Selected Preset Explanation Card */}
        {selectedTopic && (() => {
          const topic = PRESET_QUERIES.find((p) => p.id === selectedTopic);
          if (!topic) return null;
          return (
            <div className="rounded-xl border border-[var(--workspace-accent)] bg-[var(--workspace-surface)] p-4 space-y-2 shadow-xs animate-in fade-in duration-200">
              <div className="flex items-center justify-between border-b border-[#F0F4F2] pb-2">
                <span className="font-bold text-sm text-[var(--workspace-ink)]">{topic.title}</span>
                <span className="text-[12px] font-mono text-[var(--workspace-success)] bg-[var(--workspace-soft)] px-2 py-0.5 rounded font-bold">
                  VERIFIED
                </span>
              </div>
              <p className="text-sm text-[var(--workspace-text)] leading-relaxed">{topic.answer}</p>
              <div className="pt-2 border-t border-[#F0F4F2] flex items-center justify-between text-[12px] text-[var(--workspace-muted)]">
                <span className="font-mono">Citation: {topic.citation}</span>
                <span className="text-[12px] text-[var(--workspace-ink)] font-semibold">Grounded in plant records</span>
              </div>
            </div>
          );
        })()}

        {/* Statutory & SOP Knowledge Base Articles */}
        <div className="space-y-2">
          <span className="text-[12px] font-bold uppercase tracking-wider text-[var(--workspace-muted)] block">
            Workflow & reference notes ({filteredKnowledge.length})
          </span>

          <div className="space-y-2.5">
            {filteredKnowledge.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-3.5 space-y-1.5 hover:shadow-xs transition-shadow"
              >
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="font-bold text-sm text-[var(--workspace-ink)]">{item.title}</span>
                  <span className="text-[12px] font-mono text-[var(--workspace-muted)] bg-[var(--workspace-canvas)] px-2 py-0.5 rounded border border-[var(--workspace-border)]">
                    {item.clause}
                  </span>
                </div>
                <div className="text-[12px] font-mono text-[var(--workspace-accent)]">{item.source}</div>
                <p className="text-sm text-[var(--workspace-text)] leading-relaxed">{item.content}</p>
                <div className="flex flex-wrap gap-1 pt-1">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[12px] font-mono text-[var(--workspace-muted)] bg-[var(--workspace-canvas)] px-1.5 py-0.5 rounded"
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
