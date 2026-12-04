"use client";

import * as React from "react";
import {
  Search,
  CheckCircle2,
  XCircle,
  HelpCircle,
  AlertCircle,
  Plus,
  GitBranch,
  Filter,
  Send,
  ExternalLink,
  ChevronRight,
  Layers,
  Sparkles,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Drawer } from "@/components/ui/drawer";
import { Input, Select } from "@/components/ui/input";
import { useAppStore } from "@/lib/store/app-store";
import {
  Hypothesis,
  InvestigationFamily,
  InvestigationState,
  EvidenceProvenance,
  EvidenceItem,
  MissingEvidenceItem,
  CapaAction,
} from "@/types";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function InvestigationPage() {
  const {
    hypotheses,
    incidents,
    capaActions,
    selectedIncidentId,
    setSelectedIncidentId,
    addHypothesis,
    updateHypothesisState,
    addEvidenceToHypothesis,
    addMissingEvidenceToHypothesis,
    dispatchWorkOrderFromMissingEvidence,
    addToast,
  } = useAppStore();

  const [selectedHypo, setSelectedHypo] = React.useState<Hypothesis | null>(null);
  const [isAddHypoModalOpen, setIsAddHypoModalOpen] = React.useState(false);
  const [isAddEvidenceModalOpen, setIsAddEvidenceModalOpen] = React.useState(false);
  const [isAddMissingModalOpen, setIsAddMissingModalOpen] = React.useState(false);
  const [isDispatchModalOpen, setIsDispatchModalOpen] = React.useState(false);

  // Active targeted hypothesis for sub-modals
  const [targetHypoId, setTargetHypoId] = React.useState<string>("");
  const [targetMissingItem, setTargetMissingItem] = React.useState<MissingEvidenceItem | null>(null);

  // Filters
  const [familyFilter, setFamilyFilter] = React.useState<"ALL" | InvestigationFamily>("ALL");
  const [stateFilter, setStateFilter] = React.useState<"ALL" | InvestigationState>("ALL");
  const [searchQuery, setSearchQuery] = React.useState("");

  // New Hypothesis Form State
  const [newTitle, setNewTitle] = React.useState("");
  const [newFamily, setNewFamily] = React.useState<InvestigationFamily>("Organic Treatment Response");
  const [newPrimaryEvidence, setNewPrimaryEvidence] = React.useState("");
  const [newSupportingData, setNewSupportingData] = React.useState("");
  const [newInvestigator, setNewInvestigator] = React.useState("Tariqul Islam (Lead Chemist)");
  const [initialState, setInitialState] = React.useState<InvestigationState>("NEEDS_VERIFICATION");

  // Add Evidence Form State
  const [evidenceType, setEvidenceType] = React.useState<"supporting" | "contradicting">("supporting");
  const [evidenceTitle, setEvidenceTitle] = React.useState("");
  const [evidenceSourceType, setEvidenceSourceType] = React.useState<EvidenceItem["sourceType"]>("telemetry");
  const [evidenceParameter, setEvidenceParameter] = React.useState("Dissolved Oxygen (DO)");
  const [evidenceValue, setEvidenceValue] = React.useState("");
  const [evidenceUnit, setEvidenceUnit] = React.useState("mg/L");
  const [evidenceSamplingPoint, setEvidenceSamplingPoint] = React.useState("Aeration Basin #02 (Train B)");
  const [evidenceSourceRef, setEvidenceSourceRef] = React.useState("SCADA FIT-201 / Modbus Reg 40102");
  const [evidenceProvenance, setEvidenceProvenance] = React.useState<EvidenceProvenance>("TELEMETRY_LOG");
  const [evidenceConfidence] = React.useState<"High" | "Medium" | "Low">("High");

  // Add Missing Evidence Form State
  const [missingParam, setMissingParam] = React.useState("");
  const [missingRequiredRecord, setMissingRequiredRecord] = React.useState("");
  const [missingSamplingPoint, setMissingSamplingPoint] = React.useState("");
  const [missingPurpose, setMissingPurpose] = React.useState("");
  const [missingAction, setMissingAction] = React.useState("");

  // Dispatch Work Order Form State
  const [dispatchOwner, setDispatchOwner] = React.useState("Tariqul Islam (Lead Chemist)");
  const [dispatchPriority, setDispatchPriority] = React.useState<CapaAction["priority"]>("P1 - Critical");
  const [dispatchDeadline, setDispatchDeadline] = React.useState("2026-12-05");

  // Active focused incident
  const focusedIncident = incidents.find((i) => i.id === selectedIncidentId) || incidents[0];

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const inc = params.get("incidentId");
      if (inc && incidents.some((i) => i.id === inc)) {
        setSelectedIncidentId(inc);
      }
    }
  }, [incidents, setSelectedIncidentId]);

  // Active selected hypothesis for the master-detail workbench
  const [selectedHypoId, setSelectedHypoId] = React.useState<string>("");


  // Hypotheses matching current incident & filters
  const incidentHypotheses = hypotheses.filter((h) => {
    const matchesIncident = !h.incidentId || h.incidentId === focusedIncident?.id;
    const matchesFamily = familyFilter === "ALL" || h.family === familyFilter;
    const matchesState = stateFilter === "ALL" || h.state === stateFilter;
    const matchesSearch =
      h.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.primaryEvidence.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.assignedInvestigator.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesIncident && matchesFamily && matchesState && matchesSearch;
  });

  // Active selected hypothesis
  const activeHypothesis = React.useMemo(() => {
    if (selectedHypoId) {
      const found = incidentHypotheses.find((h) => h.id === selectedHypoId);
      if (found) return found;
    }
    return incidentHypotheses[0] || null;
  }, [incidentHypotheses, selectedHypoId]);

  // Calculate qualitative summary statistics (NO FAKE AI PERCENTAGES!)
  const stateCounts = React.useMemo(() => {
    const forIncident = hypotheses.filter((h) => !h.incidentId || h.incidentId === focusedIncident?.id);
    return {
      supported: forIncident.filter((h) => h.state === "POTENTIALLY_SUPPORTED").length,
      needsVerification: forIncident.filter((h) => h.state === "NEEDS_VERIFICATION").length,
      insufficient: forIncident.filter((h) => h.state === "INSUFFICIENT_EVIDENCE").length,
      contradicted: forIncident.filter((h) => h.state === "CONTRADICTED_BY_PROCESS_DATA").length,
      total: forIncident.length,
    };
  }, [hypotheses, focusedIncident]);

  // Create Hypothesis Handler
  const handleCreateHypothesis = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newPrimaryEvidence.trim()) {
      addToast({
        title: "Required Fields Missing",
        description: "Please provide a hypothesis statement and primary corroborating evidence.",
        type: "warning",
      });
      return;
    }

    addHypothesis({
      incidentId: focusedIncident?.id || "inc-01",
      title: newTitle.trim(),
      family: newFamily,
      state: initialState,
      primaryEvidence: newPrimaryEvidence.trim(),
      supportingData: newSupportingData.trim() || "Process baseline deviation documented during technical shift handover.",
      assignedInvestigator: newInvestigator,
    });

    setIsAddHypoModalOpen(false);
    setNewTitle("");
    setNewPrimaryEvidence("");
    setNewSupportingData("");
  };

  // Submit Evidence Handler
  const handleSubmitEvidence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetHypoId || !evidenceTitle.trim()) {
      addToast({
        title: "Missing Information",
        description: "Please provide a valid evidence title.",
        type: "warning",
      });
      return;
    }

    addEvidenceToHypothesis(targetHypoId, evidenceType, {
      title: evidenceTitle.trim(),
      sourceType: evidenceSourceType,
      source: evidenceSourceRef || "SCADA Telemetry Buffer",
      parameter: evidenceParameter,
      value: evidenceValue || undefined,
      unit: evidenceUnit || undefined,
      timestamp: new Date().toLocaleDateString("en-GB") + " " + new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) + " BST",
      samplingPoint: evidenceSamplingPoint,
      sourceRef: evidenceSourceRef,
      provenanceStatus: evidenceProvenance,
      confidence: evidenceConfidence,
      recordUrl: evidenceSourceType === "telemetry" ? "/flight-recorder" : "/data-studio",
    });

    setIsAddEvidenceModalOpen(false);
    setEvidenceTitle("");
    setEvidenceValue("");
  };

  // Submit Missing Evidence Handler
  const handleSubmitMissingEvidence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetHypoId || !missingParam.trim() || !missingRequiredRecord.trim()) {
      addToast({
        title: "Missing Required Fields",
        description: "Please provide parameter name and required operational record.",
        type: "warning",
      });
      return;
    }

    addMissingEvidenceToHypothesis(targetHypoId, {
      parameter: missingParam.trim(),
      requiredRecord: missingRequiredRecord.trim(),
      targetSamplingPoint: missingSamplingPoint.trim() || "Aeration Basin Outfall",
      diagnosticPurpose: missingPurpose.trim() || "Validate process deviation against baseline standard.",
      suggestedAction: missingAction.trim() || "Collect physical verification sample.",
    });

    setIsAddMissingModalOpen(false);
    setMissingParam("");
    setMissingRequiredRecord("");
    setMissingPurpose("");
    setMissingAction("");
  };

  // Dispatch Work Order Handler (Matrix-to-Ledger Integration)
  const handleDispatchWorkOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetHypoId || !targetMissingItem) return;

    dispatchWorkOrderFromMissingEvidence(targetHypoId, targetMissingItem.id, {
      owner: dispatchOwner,
      priority: dispatchPriority,
      deadline: dispatchDeadline,
    });

    addToast({
      title: "Corrective action created",
      description: "Locked into Retest Ledger with linked evidence requirement. Navigate to Retest Ledger to complete action and validate retest.",
      type: "success",
    });

    setIsDispatchModalOpen(false);
    setTargetMissingItem(null);
  };

  const openEvidenceModal = (hypoId: string, type: "supporting" | "contradicting") => {
    setTargetHypoId(hypoId);
    setEvidenceType(type);
    setIsAddEvidenceModalOpen(true);
  };

  const openMissingModal = (hypoId: string) => {
    setTargetHypoId(hypoId);
    setIsAddMissingModalOpen(true);
  };

  const openDispatchModal = (hypoId: string, item: MissingEvidenceItem) => {
    setTargetHypoId(hypoId);
    setTargetMissingItem(item);
    setIsDispatchModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="workspace-page-heading">
        <div>
          <h1 className="text-base font-bold uppercase tracking-wide text-[var(--workspace-ink)] flex items-center gap-2">
            <Search className="h-5 w-5 text-[var(--workspace-accent)]" />
            Investigation workbench
          </h1>
          <p className="mt-1 text-sm text-[var(--workspace-muted)] font-sans">
            See what supports an explanation, what challenges it, and what to check next.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/resolution">
            <Button variant="outline" size="sm" className="font-mono text-sm">
              Open Retest Ledger →
            </Button>
          </Link>
          <Button variant="primary" size="sm" onClick={() => setIsAddHypoModalOpen(true)}>
            <Plus className="h-3.5 w-3.5 mr-1" />
            Add explanation
          </Button>
        </div>
      </div>

      {/* Incident Target Synchronizer Banner */}
      <div className="rounded-2xl border border-[var(--workspace-tint)] bg-gradient-to-r from-[var(--workspace-soft)] via-[var(--workspace-canvas)] to-[var(--workspace-surface)] p-4 sm:p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-5">
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-sm font-bold text-[var(--workspace-ink)] bg-white px-2.5 py-0.5 rounded-md border border-[var(--workspace-tint)]">
              {focusedIncident?.incidentCode || "INC-2026-1189"}
            </span>
            <span
              className={cn(
                "text-[12px] font-mono font-bold uppercase px-2 py-0.5 rounded",
                focusedIncident?.severity === "critical" && "bg-[#FDF2F2] text-[var(--workspace-danger)] border border-[#F8D7D7]",
                focusedIncident?.severity === "warning" && "bg-[#FEF9EE] text-[var(--workspace-warning)] border border-[#F6E2B3]",
                focusedIncident?.severity === "info" && "bg-[#EFF6FA] text-[var(--workspace-info)] border border-[#BFDCED]"
              )}
            >
              {focusedIncident?.severity.toUpperCase()} PRIORITY
            </span>
            <span className="text-sm text-[var(--workspace-text)] font-medium font-sans">
              {focusedIncident?.stageName}
            </span>
          </div>
          <h3 className="text-base font-bold text-[var(--workspace-ink)]">
            {focusedIncident?.title}
          </h3>
          <p className="text-sm text-[var(--workspace-muted)] break-words">
            Breach: <span className="font-semibold text-[var(--workspace-text)]">{focusedIncident?.parameterBreached}</span> at <span className="font-mono font-bold text-[var(--workspace-danger)]">{focusedIncident?.recordedValue}</span> (Statutory Limit: {focusedIncident?.thresholdLimit}) • Initial Detection: {focusedIncident?.detectedAt}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full lg:w-auto shrink-0">
          {/* Qualitative Evidence State Counters */}
          <div className="rounded-xl bg-white px-3 sm:px-4 py-2.5 border border-[var(--workspace-border)] shadow-2xs flex flex-wrap items-center gap-2.5 sm:gap-3 text-sm">
            <div className="flex items-center gap-1.5" title="Potentially Supported">
              <span className="h-2 w-2 rounded-full bg-[var(--workspace-success)]" />
              <span className="font-bold text-[var(--workspace-success)] font-mono">{stateCounts.supported}</span>
              <span className="text-[var(--workspace-muted)] text-[12px]">Supported</span>
            </div>
            <span className="text-[var(--workspace-border)]">|</span>
            <div className="flex items-center gap-1.5" title="Needs Verification">
              <span className="h-2 w-2 rounded-full bg-[var(--workspace-warning)]" />
              <span className="font-bold text-[var(--workspace-warning)] font-mono">{stateCounts.needsVerification}</span>
              <span className="text-[var(--workspace-muted)] text-[12px]">Verify</span>
            </div>
            <span className="text-[var(--workspace-border)]">|</span>
            <div className="flex items-center gap-1.5" title="Contradicted by Data">
              <span className="h-2 w-2 rounded-full bg-[var(--workspace-danger)]" />
              <span className="font-bold text-[var(--workspace-danger)] font-mono">{stateCounts.contradicted}</span>
              <span className="text-[var(--workspace-muted)] text-[12px]">Refuted</span>
            </div>
          </div>

          <div className="w-full sm:w-56">
            <label className="text-[12px] text-[var(--workspace-muted)] uppercase font-mono font-bold block mb-1">
              Active Case File:
            </label>
            <Select
              value={selectedIncidentId || focusedIncident?.id || ""}
              onChange={(e) => setSelectedIncidentId(e.target.value)}
              className="text-sm font-mono h-8 bg-white"
            >
              {incidents.map((inc) => (
                <option key={inc.id} value={inc.id}>
                  {inc.incidentCode} ({inc.stageName.split(" ")[0]})
                </option>
              ))}
            </Select>
          </div>
        </div>
      </div>

      {/* Unified Search & Investigation Family Filter Bar */}
      <div className="space-y-3 bg-white p-3.5 rounded-2xl border border-[var(--workspace-border)] shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="h-3.5 w-3.5 text-[var(--workspace-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Search evidence or hypotheses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 text-sm h-8.5 rounded-xl border-[var(--workspace-border)]"
            />
          </div>

          {/* Canonical Investigation Families */}
          <div className="flex items-center gap-1.5 flex-wrap text-sm">
            {(
              [
                { id: "ALL", label: "All Families" },
                { id: "Organic Treatment Response", label: "Organic Response (COD, BOD, DO)" },
                { id: "Solids Separation & Clarification", label: "Solids (TSS, SVI)" },
                { id: "Resource-Intensity & Hydraulic Deviations", label: "Resource & Energy" },
                { id: "TDS Persistence Screening", label: "TDS Screening" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFamilyFilter(tab.id as InvestigationFamily | "ALL")}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-sm font-medium transition-all",
                  familyFilter === tab.id
                    ? "bg-[var(--workspace-ink)] text-white font-semibold shadow-xs"
                    : "bg-[var(--workspace-canvas)] text-[var(--workspace-muted)] hover:text-[var(--workspace-ink)] hover:bg-[var(--workspace-soft)] border border-[var(--workspace-border)]"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Qualitative State Filter Pills */}
        <div className="flex items-center gap-1.5 pt-2.5 border-t border-[#F0F4F2] flex-wrap text-sm font-mono">
          <span className="text-[var(--workspace-muted)] text-[12px] uppercase font-bold mr-1 flex items-center gap-1">
            <Filter className="h-3 w-3 text-[var(--workspace-muted)]" /> State:
          </span>
          {(
            [
              { label: "ALL STATES", value: "ALL" },
              { label: "SUPPORTED", value: "POTENTIALLY_SUPPORTED" },
              { label: "NEEDS VERIFICATION", value: "NEEDS_VERIFICATION" },
              { label: "INSUFFICIENT", value: "INSUFFICIENT_EVIDENCE" },
              { label: "CONTRADICTED", value: "CONTRADICTED_BY_PROCESS_DATA" },
            ] as const
          ).map((item) => (
            <button
              key={item.value}
              onClick={() => setStateFilter(item.value as InvestigationState | "ALL")}
              className={cn(
                "px-2.5 py-1 rounded-lg text-[12px] transition-all border",
                stateFilter === item.value
                  ? "bg-[var(--workspace-text)] text-white font-bold border-[var(--workspace-text)] shadow-2xs"
                  : "bg-white text-[var(--workspace-muted)] border-[var(--workspace-border)] hover:bg-[var(--workspace-canvas)] hover:text-[var(--workspace-ink)]"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* MASTER-DETAIL SPLIT WORKBENCH (Linear / Datadog Style) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Master Hypothesis Roster (4 Cols) */}
        <div className="lg:col-span-4 xl:col-span-4 space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-sm font-bold uppercase tracking-wider text-[var(--workspace-ink)] flex items-center gap-1.5">
              <GitBranch className="h-3.5 w-3.5 text-[var(--workspace-accent)]" />
              Candidate Hypotheses ({incidentHypotheses.length})
            </span>
            <span className="text-[12px] text-[var(--workspace-muted)] font-mono">Select to inspect</span>
          </div>

          {incidentHypotheses.length === 0 ? (
            <div className="rounded-2xl border border-[var(--workspace-border)] bg-white p-8 text-center text-[var(--workspace-muted)]">
              <GitBranch className="h-6 w-6 mx-auto text-[var(--workspace-accent)] mb-2 opacity-50" />
              <div className="text-sm font-semibold text-[var(--workspace-text)]">No Hypotheses Found</div>
              <p className="text-[12px] text-[var(--workspace-muted)] mt-1">
                Adjust filters or add a new hypothesis node.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {incidentHypotheses.map((hyp) => {
                const isSelected = activeHypothesis?.id === hyp.id;
                const isSupported = hyp.state === "POTENTIALLY_SUPPORTED";
                const isContradicted = hyp.state === "CONTRADICTED_BY_PROCESS_DATA";
                const isNeedsVerify = hyp.state === "NEEDS_VERIFICATION";
                const isInsufficient = hyp.state === "INSUFFICIENT_EVIDENCE";

                return (
                  <div
                    key={hyp.id}
                    onClick={() => setSelectedHypoId(hyp.id)}
                    className={cn(
                      "rounded-xl border p-3.5 cursor-pointer transition-all text-left space-y-2 relative overflow-hidden",
                      isSelected
                        ? "bg-white border-[var(--workspace-accent)] shadow-sm ring-2 ring-[var(--workspace-accent)]/20"
                        : "bg-white border-[var(--workspace-border)] hover:border-[var(--workspace-accent)]/50 hover:bg-[var(--workspace-canvas)]",
                      isSupported && "border-l-4 border-l-[var(--workspace-success)]",
                      isContradicted && "border-l-4 border-l-[var(--workspace-danger)]",
                      isNeedsVerify && "border-l-4 border-l-[var(--workspace-warning)]",
                      isInsufficient && "border-l-4 border-l-[var(--workspace-info)]"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[12px] font-mono font-bold text-[var(--workspace-ink)] bg-[var(--workspace-soft)] px-1.5 py-0.5 rounded border border-[var(--workspace-tint)]">
                          {hyp.id.toUpperCase()}
                        </span>
                        <span className="text-[12px] text-[var(--workspace-muted)] truncate max-w-[130px]">
                          {hyp.family.split(" ")[0]}
                        </span>
                      </div>

                      <span
                        className={cn(
                          "text-[12px] font-mono uppercase font-bold px-1.5 py-0.5 rounded flex items-center gap-1",
                          isSupported && "bg-[var(--workspace-soft)] text-[var(--workspace-success)]",
                          isContradicted && "bg-[#FDF2F2] text-[var(--workspace-danger)]",
                          isNeedsVerify && "bg-[#FEF9EE] text-[var(--workspace-warning)]",
                          isInsufficient && "bg-[#EFF6FA] text-[var(--workspace-info)]"
                        )}
                      >
                        {isSupported && <CheckCircle2 className="h-2.5 w-2.5" />}
                        {isContradicted && <XCircle className="h-2.5 w-2.5" />}
                        {isNeedsVerify && <AlertCircle className="h-2.5 w-2.5" />}
                        {isInsufficient && <HelpCircle className="h-2.5 w-2.5" />}
                        {hyp.state === "POTENTIALLY_SUPPORTED" ? "Supported" : hyp.state === "CONTRADICTED_BY_PROCESS_DATA" ? "Refuted" : hyp.state === "NEEDS_VERIFICATION" ? "Verify" : "Insufficient"}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-[var(--workspace-ink)] leading-snug line-clamp-2">
                      {hyp.title}
                    </h4>

                    {/* Evidence summary pill row */}
                    <div className="flex items-center gap-2 pt-1 border-t border-[#F0F4F2] text-[12px] font-mono">
                      <span className="text-[var(--workspace-success)] font-bold">
                        ✓ {hyp.supportingEvidence?.length || 0}
                      </span>
                      <span className="text-[var(--workspace-muted)]">•</span>
                      <span className="text-[var(--workspace-danger)] font-bold">
                        ✕ {hyp.contradictingEvidence?.length || 0}
                      </span>
                      <span className="text-[var(--workspace-muted)]">•</span>
                      <span className="text-[var(--workspace-warning)] font-bold">
                        ! {hyp.missingEvidence?.length || 0} Missing
                      </span>
                      <ChevronRight className={cn("h-3 w-3 ml-auto transition-transform", isSelected ? "text-[var(--workspace-accent)] translate-x-0.5" : "text-[var(--workspace-muted)]")} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Deep Counter-Evidence Workbench (8 Cols) */}
        <div className="lg:col-span-8 xl:col-span-8 space-y-4">
          {!activeHypothesis ? (
            <div className="rounded-2xl border border-[var(--workspace-border)] bg-white p-12 text-center text-[var(--workspace-muted)]">
              <Layers className="h-8 w-8 mx-auto text-[var(--workspace-accent)] mb-2 opacity-50" />
              <div className="text-sm font-semibold text-[var(--workspace-text)]">Select a Hypothesis Node</div>
              <p className="text-sm text-[var(--workspace-muted)] mt-1">
                Choose any candidate hypothesis from the roster on the left to inspect its counter-evidence matrix.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Active Hypothesis Focus Card */}
              <div className="rounded-2xl border border-[var(--workspace-border)] bg-white p-5 shadow-xs space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F0F4F2] pb-3.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-mono font-bold text-[var(--workspace-ink)] bg-[var(--workspace-soft)] px-2.5 py-1 rounded-md border border-[var(--workspace-tint)]">
                      {activeHypothesis.id.toUpperCase()}
                    </span>
                    <span className="text-sm font-mono font-semibold text-[var(--workspace-text)] bg-[var(--workspace-canvas)] px-2 py-1 rounded-md border border-[var(--workspace-border)]">
                      {activeHypothesis.family}
                    </span>
                    <span className="text-sm text-[var(--workspace-muted)] font-sans">
                      Lead: <strong className="text-[var(--workspace-text)]">{activeHypothesis.assignedInvestigator}</strong>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 shrink-0">
                    {/* Qualitative State Selector */}
                    <Select
                      value={activeHypothesis.state}
                      onChange={(e) => updateHypothesisState(activeHypothesis.id, e.target.value as InvestigationState)}
                      className="text-sm font-mono h-8 w-full sm:w-44 bg-[var(--workspace-canvas)] font-bold"
                    >
                      <option value="POTENTIALLY_SUPPORTED">✓ Potentially Supported</option>
                      <option value="NEEDS_VERIFICATION">? Needs Verification</option>
                      <option value="INSUFFICIENT_EVIDENCE">! Insufficient Evidence</option>
                      <option value="CONTRADICTED_BY_PROCESS_DATA">✕ Contradicted by Data</option>
                    </Select>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedHypo(activeHypothesis)}
                      className="text-sm h-8 text-[var(--workspace-ink)] hover:bg-[var(--workspace-soft)]"
                    >
                      Audit Trail <ChevronRight className="h-3 w-3 ml-0.5" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="text-base font-bold text-[var(--workspace-ink)] leading-snug">
                    {activeHypothesis.title}
                  </h3>
                  {/* Clean callout quote without nested boxes */}
                  <div className="p-3 rounded-xl bg-[var(--workspace-canvas)] border-l-3 border-[var(--workspace-accent)] text-sm leading-relaxed text-[var(--workspace-text)] mt-2">
                    <span className="font-mono text-[12px] font-bold uppercase text-[var(--workspace-muted)] block mb-0.5">
                      Corroborating Process Baseline:
                    </span>
                    {activeHypothesis.primaryEvidence}
                  </div>
                </div>

                {/* Serialized Matrix Summary Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 text-sm">
                  <span className="text-[12px] font-mono text-[var(--workspace-muted)] font-bold uppercase tracking-wider">
                    Counter-Evidence Matrix &bull; Serialized Analysis View
                  </span>
                  <div className="flex flex-wrap items-center gap-2 text-[12px] font-mono font-medium text-[var(--workspace-text)]">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#EAF7EE] text-[var(--workspace-success)] border border-[#C5E6D6]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--workspace-success)]" />
                      {activeHypothesis.supportingEvidence.length} Supporting
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#FCEDED] text-[var(--workspace-danger)] border border-[#F5C2C2]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--workspace-danger)]" />
                      {activeHypothesis.contradictingEvidence.length} Contradictory
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#FEF6E9] text-[var(--workspace-warning)] border border-[#F6DDB0]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--workspace-warning)]" />
                      {activeHypothesis.missingEvidence.length} Missing
                    </span>
                  </div>
                </div>
              </div>

              {/* SERIALIZED HORIZONTAL EVIDENCE SECTIONS (Solution A) */}
              <div className="space-y-4">
                {/* 1. SUPPORTING EVIDENCE SECTION */}
                <div className="rounded-2xl border border-[#C5E6D6] bg-white p-4.5 space-y-3 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0F4F2] pb-2.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="h-5 w-5 rounded-full bg-[var(--workspace-soft)] text-[var(--workspace-success)] flex items-center justify-center font-bold text-sm">
                        1
                      </span>
                      <h4 className="text-sm font-bold uppercase tracking-wider text-[var(--workspace-ink)] flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4 text-[var(--workspace-success)]" />
                        Supporting Evidence
                      </h4>
                      <span className="text-[12px] font-mono font-bold bg-[var(--workspace-soft)] text-[var(--workspace-success)] px-2 py-0.5 rounded-md border border-[#C5E6D6]">
                        {activeHypothesis.supportingEvidence?.length || 0} Corroborating Records
                      </span>
                    </div>

                    <button
                      onClick={() => openEvidenceModal(activeHypothesis.id, "supporting")}
                      className="text-sm font-mono text-[var(--workspace-ink)] hover:text-[var(--workspace-accent)] flex items-center gap-1 font-semibold bg-[var(--workspace-soft)] px-2.5 py-1 rounded-lg hover:bg-[var(--workspace-tint)]/40 transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Record
                    </button>
                  </div>

                  {(!activeHypothesis.supportingEvidence || activeHypothesis.supportingEvidence.length === 0) ? (
                    <div className="p-4 text-center text-sm text-[var(--workspace-muted)] bg-[var(--workspace-canvas)] rounded-xl border border-dashed border-[var(--workspace-border)]">
                      No supporting physical evidence currently logged for this hypothesis.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {activeHypothesis.supportingEvidence.map((ev) => (
                        <div
                          key={ev.id}
                          className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-canvas)]/60 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[var(--workspace-success)]/50 hover:bg-white transition-all shadow-2xs"
                        >
                          <div className="flex items-start sm:items-center gap-3">
                            <span className="font-mono text-[12px] font-bold text-[var(--workspace-success)] bg-[var(--workspace-soft)] px-2 py-0.5 rounded border border-[#C5E6D6] shrink-0">
                              {ev.provenanceStatus}
                            </span>
                            <div>
                              <div className="font-bold text-sm text-[var(--workspace-ink)]">{ev.title}</div>
                              <div className="text-[12px] text-[var(--workspace-muted)] flex items-center gap-2 mt-0.5 flex-wrap">
                                <span>Sampling: <strong className="text-[var(--workspace-text)] font-medium">{ev.samplingPoint}</strong></span>
                                <span>•</span>
                                <span className="font-mono text-[12px]">{ev.timestamp}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
                            {ev.value && (
                              <span className="font-mono font-bold text-sm text-[var(--workspace-success)] bg-white px-2.5 py-1 rounded-md border border-[#C5E6D6] shadow-2xs">
                                {ev.parameter}: {ev.value} {ev.unit}
                              </span>
                            )}
                            {ev.recordUrl && (
                              <Link
                                href={ev.recordUrl}
                                className="text-sm font-semibold text-[var(--workspace-ink)] hover:underline flex items-center gap-1 font-mono"
                              >
                                View <ExternalLink className="h-3 w-3 opacity-70" />
                              </Link>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 2. CONTRADICTORY EVIDENCE SECTION */}
                <div className="rounded-2xl border border-[#F8D7D7] bg-white p-4.5 space-y-3 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0F4F2] pb-2.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="h-5 w-5 rounded-full bg-[#FDF2F2] text-[var(--workspace-danger)] flex items-center justify-center font-bold text-sm">
                        2
                      </span>
                      <h4 className="text-sm font-bold uppercase tracking-wider text-[var(--workspace-ink)] flex items-center gap-1.5">
                        <XCircle className="h-4 w-4 text-[var(--workspace-danger)]" />
                        Contradictory Evidence
                      </h4>
                      <span className="text-[12px] font-mono font-bold bg-[#FDF2F2] text-[var(--workspace-danger)] px-2 py-0.5 rounded-md border border-[#F8D7D7]">
                        {activeHypothesis.contradictingEvidence?.length || 0} Conflicting Records
                      </span>
                    </div>

                    <button
                      onClick={() => openEvidenceModal(activeHypothesis.id, "contradicting")}
                      className="text-sm font-mono text-[var(--workspace-ink)] hover:text-[var(--workspace-accent)] flex items-center gap-1 font-semibold bg-[var(--workspace-soft)] px-2.5 py-1 rounded-lg hover:bg-[var(--workspace-tint)]/40 transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Record
                    </button>
                  </div>

                  {(!activeHypothesis.contradictingEvidence || activeHypothesis.contradictingEvidence.length === 0) ? (
                    <div className="p-4 text-center text-sm text-[var(--workspace-muted)] bg-[var(--workspace-canvas)] rounded-xl border border-dashed border-[var(--workspace-border)]">
                      No contradictory physical records logged yet for this hypothesis.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {activeHypothesis.contradictingEvidence.map((ev) => (
                        <div
                          key={ev.id}
                          className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-canvas)]/60 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[var(--workspace-danger)]/50 hover:bg-white transition-all shadow-2xs"
                        >
                          <div className="flex items-start sm:items-center gap-3">
                            <span className="font-mono text-[12px] font-bold text-[var(--workspace-danger)] bg-[#FDF2F2] px-2 py-0.5 rounded border border-[#F8D7D7] shrink-0">
                              {ev.provenanceStatus}
                            </span>
                            <div>
                              <div className="font-bold text-sm text-[var(--workspace-ink)]">{ev.title}</div>
                              <div className="text-[12px] text-[var(--workspace-muted)] flex items-center gap-2 mt-0.5 flex-wrap">
                                <span>Sampling: <strong className="text-[var(--workspace-text)] font-medium">{ev.samplingPoint}</strong></span>
                                <span>•</span>
                                <span className="font-mono text-[12px]">{ev.timestamp}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
                            {ev.value && (
                              <span className="font-mono font-bold text-sm text-[var(--workspace-danger)] bg-white px-2.5 py-1 rounded-md border border-[#F8D7D7] shadow-2xs">
                                {ev.parameter}: {ev.value} {ev.unit}
                              </span>
                            )}
                            {ev.recordUrl && (
                              <Link
                                href={ev.recordUrl}
                                className="text-sm font-semibold text-[var(--workspace-ink)] hover:underline flex items-center gap-1 font-mono"
                              >
                                View <ExternalLink className="h-3 w-3 opacity-70" />
                              </Link>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 3. MISSING EVIDENCE REQUIREMENTS SECTION */}
                <div className="rounded-2xl border border-[#F6E2B3] bg-white p-4.5 space-y-3 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0F4F2] pb-2.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="h-5 w-5 rounded-full bg-[#FEF9EE] text-[var(--workspace-warning)] flex items-center justify-center font-bold text-sm">
                        3
                      </span>
                      <h4 className="text-sm font-bold uppercase tracking-wider text-[var(--workspace-ink)] flex items-center gap-1.5">
                        <AlertCircle className="h-4 w-4 text-[var(--workspace-warning)]" />
                        Missing Diagnostic Requirements
                      </h4>
                      <span className="text-[12px] font-mono font-bold bg-[#FEF9EE] text-[var(--workspace-warning)] px-2 py-0.5 rounded-md border border-[#F6E2B3]">
                        {activeHypothesis.missingEvidence?.length || 0} Action Items Needed
                      </span>
                    </div>

                    <button
                      onClick={() => openMissingModal(activeHypothesis.id)}
                      className="text-sm font-mono text-[var(--workspace-ink)] hover:text-[var(--workspace-accent)] flex items-center gap-1 font-semibold bg-[var(--workspace-soft)] px-2.5 py-1 rounded-lg hover:bg-[var(--workspace-tint)]/40 transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" /> Log Requirement
                    </button>
                  </div>

                  {(!activeHypothesis.missingEvidence || activeHypothesis.missingEvidence.length === 0) ? (
                    <div className="p-4 text-center text-sm text-[var(--workspace-muted)] bg-[var(--workspace-canvas)] rounded-xl border border-dashed border-[var(--workspace-border)]">
                      All required diagnostic data fields are accounted for.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {activeHypothesis.missingEvidence.map((m) => {
                        const isDispatched = Boolean(m.assignedWorkOrderId);
                        const linkedCapa = capaActions.find((c) => c.id === m.assignedWorkOrderId);

                        return (
                          <div
                            key={m.id}
                            className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-canvas)]/60 p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-[var(--workspace-warning)]/60 hover:bg-white transition-all shadow-2xs"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-mono text-[12px] font-bold text-[var(--workspace-warning)] bg-[#FEF9EE] px-2 py-0.5 rounded border border-[#F6E2B3]">
                                  MISSING METRIC
                                </span>
                                <span className="font-bold text-sm text-[var(--workspace-ink)]">{m.parameter}</span>
                                <span className="text-[var(--workspace-border)]">•</span>
                                <span className="text-[12px] text-[var(--workspace-muted)]">Target: <strong className="font-medium text-[var(--workspace-text)]">{m.targetSamplingPoint}</strong></span>
                              </div>
                              <p className="text-sm text-[var(--workspace-text)] font-medium leading-snug">
                                {m.requiredRecord}
                              </p>
                              <p className="text-[12px] text-[var(--workspace-muted)]">
                                <strong className="text-[var(--workspace-text)] font-medium">Diagnostic Purpose:</strong> {m.diagnosticPurpose}
                              </p>
                            </div>

                            <div className="shrink-0 self-end md:self-auto">
                              {isDispatched ? (
                                <Link
                                  href="/resolution"
                                  className="text-sm font-mono text-[var(--workspace-success)] font-bold flex items-center gap-1.5 bg-[var(--workspace-soft)] px-3 py-1.5 rounded-lg border border-[#C5E6D6] hover:underline shadow-2xs"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  {linkedCapa?.code || "Work Order Active"} → Retest Ledger
                                </Link>
                              ) : (
                                <Button
                                  variant="primary"
                                  size="sm"
                                  onClick={() => openDispatchModal(activeHypothesis.id, m)}
                                  className="text-sm font-mono h-8 bg-[var(--workspace-ink)] text-white hover:bg-[#1E6B60] shadow-xs"
                                >
                                  <Send className="h-3 w-3 mr-1.5" />
                                  Dispatch Work Order
                                </Button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Grounded Recommendation Banner */}
              {activeHypothesis.nextRecommendation && (
                <div className="p-4.5 rounded-2xl bg-gradient-to-r from-[var(--workspace-canvas)] via-[var(--workspace-surface)] to-[var(--workspace-soft)] border border-[var(--workspace-tint)] flex flex-col md:flex-row md:items-center justify-between gap-4 text-sm shadow-xs">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[12px] uppercase font-mono font-bold text-[var(--workspace-ink)] bg-white px-2 py-0.5 rounded border border-[var(--workspace-tint)] flex items-center gap-1">
                        <Sparkles className="h-3 w-3 text-[var(--workspace-accent)]" /> Next Useful Evidence Recommended:
                      </span>
                      <span className="text-[12px] font-mono text-[var(--workspace-warning)] font-semibold bg-[#FEF9EE] px-2 py-0.5 rounded">
                        Urgency: {activeHypothesis.nextRecommendation.urgency}
                      </span>
                    </div>
                    <p className="text-[var(--workspace-text)] font-semibold text-sm leading-relaxed">
                      {activeHypothesis.nextRecommendation.recommendationText}
                    </p>
                    <p className="text-[12px] text-[var(--workspace-muted)]">
                      <strong>Diagnostic Utility:</strong> {activeHypothesis.nextRecommendation.diagnosticUtility}
                    </p>
                  </div>

                  <div className="shrink-0">
                    <Link href="/resolution">
                      <Button variant="primary" size="sm" className="text-sm shadow-xs">
                        Proceed to Retest Ledger →
                      </Button>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      {/* Modal 1: Add Hypothesis Modal */}
      <Modal
        isOpen={isAddHypoModalOpen}
        onClose={() => setIsAddHypoModalOpen(false)}
        title="Formulate Investigation Hypothesis Node"
        description="Add a candidate explanation for the active process deviation. Must belong to one of three canonical families."
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button variant="secondary" size="sm" onClick={() => setIsAddHypoModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleCreateHypothesis}>
              Insert Hypothesis Node
            </Button>
          </div>
        }
      >
        <form onSubmit={handleCreateHypothesis} className="space-y-3.5 text-sm">
          <div>
            <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
              Hypothesis Statement <span className="text-[var(--workspace-danger)]">*</span>
            </label>
            <Input
              placeholder="e.g. Sludge return pump impeller clogging reducing RAS volume and elevating effluent COD"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                Canonical Investigation Family
              </label>
              <Select
                value={newFamily}
                onChange={(e) => setNewFamily(e.target.value as InvestigationFamily)}
              >
                <option value="Organic Treatment Response">Organic Response (COD, BOD, DO, F/M)</option>
                <option value="Solids Separation & Clarification">Solids Separation (TSS, SVI, MLSS)</option>
                <option value="Resource-Intensity & Hydraulic Deviations">Resource & Energy (kWh, m³/h)</option>
                <option value="TDS Persistence Screening">TDS Persistence Screening</option>
              </Select>
            </div>

            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                Initial Qualitative State
              </label>
              <Select
                value={initialState}
                onChange={(e) => setInitialState(e.target.value as InvestigationState)}
              >
                <option value="NEEDS_VERIFICATION">Needs Verification</option>
                <option value="INSUFFICIENT_EVIDENCE">Insufficient Evidence</option>
                <option value="POTENTIALLY_SUPPORTED">Potentially Supported</option>
                <option value="CONTRADICTED_BY_PROCESS_DATA">Contradicted by Data</option>
              </Select>
            </div>
          </div>

          <div>
            <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
              Primary Corroborating Baseline Deviation <span className="text-[var(--workspace-danger)]">*</span>
            </label>
            <Input
              placeholder="e.g. PLC motor current dropped to 0A with vibration spike on bearing"
              value={newPrimaryEvidence}
              onChange={(e) => setNewPrimaryEvidence(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
              Field Notes / Plant Context
            </label>
            <Input
              placeholder="Cite telemetry tags, lab titration logs, or physical inspection notes"
              value={newSupportingData}
              onChange={(e) => setNewSupportingData(e.target.value)}
            />
          </div>

          <div>
            <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
              Assigned Investigator
            </label>
            <Select
              value={newInvestigator}
              onChange={(e) => setNewInvestigator(e.target.value)}
            >
              <option value="Tariqul Islam (Lead Chemist)">Tariqul Islam (Lead Chemist)</option>
              <option value="M. Rahman (Electrical Lead)">M. Rahman (Electrical Lead)</option>
              <option value="Shahana Akter (Lab QC)">Shahana Akter (Lab QC)</option>
              <option value="Kazi Rafiq (Shift Supervisor)">Kazi Rafiq (Shift Supervisor)</option>
            </Select>
          </div>
        </form>
      </Modal>

      {/* Modal 2: Add Evidence Item (Supporting or Contradictory) */}
      <Modal
        isOpen={isAddEvidenceModalOpen}
        onClose={() => setIsAddEvidenceModalOpen(false)}
        title={`Attach ${evidenceType === "supporting" ? "Supporting" : "Contradictory"} Physical Record`}
        description="Link an accredited lab bench log, SCADA telemetry buffer, or PLC alarm register to this hypothesis."
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button variant="secondary" size="sm" onClick={() => setIsAddEvidenceModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleSubmitEvidence}>
              Attach Evidence Record
            </Button>
          </div>
        }
      >
        <form onSubmit={handleSubmitEvidence} className="space-y-3.5 text-sm">
          <div>
            <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
              Evidence Record Title <span className="text-[var(--workspace-danger)]">*</span>
            </label>
            <Input
              placeholder="e.g. Inflow Conductivity Surge Plot (FIT-101)"
              value={evidenceTitle}
              onChange={(e) => setEvidenceTitle(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                Source Type
              </label>
              <Select
                value={evidenceSourceType}
                onChange={(e) => setEvidenceSourceType(e.target.value as EvidenceItem["sourceType"])}
              >
                <option value="telemetry">SCADA Online Telemetry</option>
                <option value="lab_log">Accredited Bench Lab Log</option>
                <option value="plc">PLC Alarm Register</option>
                <option value="inspection">Physical Shift Inspection</option>
                <option value="sop">SOP Regulatory Standard</option>
              </Select>
            </div>

            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                Provenance Status
              </label>
              <Select
                value={evidenceProvenance}
                onChange={(e) => setEvidenceProvenance(e.target.value as EvidenceProvenance)}
              >
                <option value="VERIFIED_BENCH">VERIFIED_BENCH (Accredited)</option>
                <option value="TELEMETRY_LOG">TELEMETRY_LOG (Modbus RTU)</option>
                <option value="PLC_REGISTER">PLC_REGISTER (Industrial Controller)</option>
                <option value="FIELD_INSPECTION">FIELD_INSPECTION (Physical Audit)</option>
                <option value="UNVERIFIED_LOGBOOK">UNVERIFIED_LOGBOOK (Manual)</option>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">Parameter</label>
              <Input
                value={evidenceParameter}
                onChange={(e) => setEvidenceParameter(e.target.value)}
              />
            </div>
            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">Measurement Value</label>
              <Input
                value={evidenceValue}
                placeholder="e.g. 1.55"
                onChange={(e) => setEvidenceValue(e.target.value)}
              />
            </div>
            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">Unit</label>
              <Input
                value={evidenceUnit}
                onChange={(e) => setEvidenceUnit(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">Sampling Point</label>
              <Input
                value={evidenceSamplingPoint}
                onChange={(e) => setEvidenceSamplingPoint(e.target.value)}
              />
            </div>
            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">Source Reference / Tag</label>
              <Input
                value={evidenceSourceRef}
                onChange={(e) => setEvidenceSourceRef(e.target.value)}
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* Modal 3: Add Missing Evidence Requirement */}
      <Modal
        isOpen={isAddMissingModalOpen}
        onClose={() => setIsAddMissingModalOpen(false)}
        title="Record Missing Evidence Requirement"
        description="Specify unrecorded information required to distinguish or evaluate this hypothesis."
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button variant="secondary" size="sm" onClick={() => setIsAddMissingModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleSubmitMissingEvidence}>
              Log Missing Requirement
            </Button>
          </div>
        }
      >
        <form onSubmit={handleSubmitMissingEvidence} className="space-y-3.5 text-sm">
          <div>
            <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
              Missing Parameter Name <span className="text-[var(--workspace-danger)]">*</span>
            </label>
            <Input
              placeholder="e.g. Influent Soluble COD / F/M Ratio"
              value={missingParam}
              onChange={(e) => setMissingParam(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
              Required Operational Record <span className="text-[var(--workspace-danger)]">*</span>
            </label>
            <Input
              placeholder="e.g. Immediate Composite 2-Hour COD Titration at Equalization Outfall"
              value={missingRequiredRecord}
              onChange={(e) => setMissingRequiredRecord(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                Target Sampling Point
              </label>
              <Input
                placeholder="e.g. Equalization Basin Outfall"
                value={missingSamplingPoint}
                onChange={(e) => setMissingSamplingPoint(e.target.value)}
              />
            </div>
            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                Suggested Physical Action
              </label>
              <Input
                placeholder="e.g. Collect grab sample and run closed-reflux test"
                value={missingAction}
                onChange={(e) => setMissingAction(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
              Diagnostic Purpose
            </label>
            <Input
              placeholder="e.g. Confirm whether organic load exceeded microbial capacity before collapse"
              value={missingPurpose}
              onChange={(e) => setMissingPurpose(e.target.value)}
            />
          </div>
        </form>
      </Modal>

      {/* Modal 4: Dispatch Work Order From Missing Evidence (Matrix-to-Ledger) */}
      {targetMissingItem && (
        <Modal
          isOpen={isDispatchModalOpen}
          onClose={() => setIsDispatchModalOpen(false)}
          title="Dispatch Linked Investigation Work Order"
          description="Transform this missing evidence requirement into an accountable CAPA work order in the Retest Ledger."
          size="md"
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <Button variant="secondary" size="sm" onClick={() => setIsDispatchModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleDispatchWorkOrder}>
                Dispatch & Lock to Retest Ledger
              </Button>
            </div>
          }
        >
          <form onSubmit={handleDispatchWorkOrder} className="space-y-3.5 text-sm">
            <div className="rounded-lg bg-[var(--workspace-soft)] p-3 border border-[var(--workspace-tint)]">
              <span className="text-[12px] uppercase font-mono font-bold text-[var(--workspace-ink)] block">
                Target Evidence Requirement:
              </span>
              <div className="text-sm font-bold text-[var(--workspace-text)] mt-0.5">{targetMissingItem.parameter}</div>
              <div className="text-[12px] text-[var(--workspace-muted)] font-sans mt-0.5">{targetMissingItem.requiredRecord}</div>
              <div className="text-[12px] font-mono text-[var(--workspace-ink)] mt-1 pt-1 border-t border-[var(--workspace-tint)]/60">
                Traceable to Hypothesis: {targetHypoId.toUpperCase()} • Incident: {focusedIncident?.incidentCode}
              </div>
            </div>

            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                Assigned Responsible Engineer
              </label>
              <Select
                value={dispatchOwner}
                onChange={(e) => setDispatchOwner(e.target.value)}
              >
                <option value="Tariqul Islam (Lead Chemist)">Tariqul Islam (Lead Chemist)</option>
                <option value="M. Rahman (Mechanical Tech)">M. Rahman (Mechanical Tech)</option>
                <option value="Shahana Akter (Lab QC)">Shahana Akter (Lab QC)</option>
                <option value="Kazi Rafiq (Shift Supervisor)">Kazi Rafiq (Shift Supervisor)</option>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                  Investigation Priority
                </label>
                <Select
                  value={dispatchPriority}
                  onChange={(e) => setDispatchPriority(e.target.value as CapaAction["priority"])}
                >
                  <option value="P1 - Critical">P1 - Critical (Immediate)</option>
                  <option value="P2 - High">P2 - High (Within 24 Hours)</option>
                  <option value="P3 - Normal">P3 - Normal (Scheduled Audit)</option>
                </Select>
              </div>

              <div>
                <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                  Remediation & Retest Deadline
                </label>
                <Input
                  type="date"
                  value={dispatchDeadline}
                  onChange={(e) => setDispatchDeadline(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="text-[12px] text-[var(--workspace-muted)] bg-[var(--workspace-canvas)] p-2.5 rounded border border-[var(--workspace-border)] font-sans">
              ℹ️ <strong>Scientific Gatekeeper Notice:</strong> This work order will enter the <strong>Retest Ledger</strong> in state <code>RETEST_REQUIRED</code>. Incident closure will remain strictly blocked until a valid laboratory retest confirms compliance.
            </div>
          </form>
        </Modal>
      )}

      {/* Selected Hypothesis Audit Trail Drawer */}
      {selectedHypo && (
        <Drawer
          isOpen={!!selectedHypo}
          onClose={() => setSelectedHypo(null)}
          title={`Forensic Audit: ${selectedHypo.id.toUpperCase()}`}
          subtitle={selectedHypo.title}
          badge={{
            label: selectedHypo.state.replace(/_/g, " "),
            variant:
              selectedHypo.state === "POTENTIALLY_SUPPORTED"
                ? "success"
                : selectedHypo.state === "CONTRADICTED_BY_PROCESS_DATA"
                ? "neutral"
                : "warning",
          }}
          size="lg"
          footer={
            <div className="flex items-center justify-between w-full">
              <Link href="/resolution">
                <Button variant="primary" size="sm">
                  Open Retest Ledger →
                </Button>
              </Link>
              <Button variant="secondary" size="sm" onClick={() => setSelectedHypo(null)}>
                Close
              </Button>
            </div>
          }
        >
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-canvas)] p-3 shadow-2xs">
                <span className="text-[12px] uppercase font-mono text-[var(--workspace-muted)] block">Canonical Family</span>
                <span className="font-bold text-[var(--workspace-ink)] text-sm mt-0.5 block">{selectedHypo.family}</span>
              </div>
              <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-canvas)] p-3 shadow-2xs">
                <span className="text-[12px] uppercase font-mono text-[var(--workspace-muted)] block">Qualitative State</span>
                <span className="font-bold text-[var(--workspace-text)] text-sm mt-0.5 block">{selectedHypo.state.replace(/_/g, " ")}</span>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-4 shadow-2xs">
              <span className="text-[12px] uppercase font-mono text-[var(--workspace-muted)] block font-semibold">
                Primary Physical Evidence
              </span>
              <p className="text-[var(--workspace-text)] text-sm mt-1 leading-relaxed">
                {selectedHypo.primaryEvidence}
              </p>
            </div>

            {/* Audit History Timeline */}
            <div className="space-y-2">
              <h5 className="text-[12px] font-bold uppercase tracking-wide text-[var(--workspace-ink)] flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[var(--workspace-accent)]" />
                Investigation Activity Timeline ({selectedHypo.auditHistory?.length || 0} Events)
              </h5>

              <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-canvas)] p-3 space-y-2">
                {(selectedHypo.auditHistory || []).map((ev, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-sm pb-2 border-b border-[var(--workspace-border)] last:border-0 last:pb-0">
                    <div className="h-2 w-2 rounded-full bg-[var(--workspace-accent)] mt-1.5 shrink-0" />
                    <div>
                      <div className="font-medium text-[var(--workspace-text)]">{ev.action}</div>
                      <div className="text-[12px] text-[var(--workspace-muted)] font-mono mt-0.5">
                        {ev.timestamp} • Actor: {ev.actor}
                      </div>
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
