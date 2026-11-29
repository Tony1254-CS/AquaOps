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
      title: "Work Order Dispatched to Screen 04",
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E1EAE6] pb-4">
        <div>
          <h1 className="text-base font-bold uppercase tracking-wide text-[#174F49] flex items-center gap-2">
            <Search className="h-5 w-5 text-[#38AFA0]" />
            Counter-Evidence Investigation Engine
          </h1>
          <p className="mt-1 text-xs text-[#71847E] font-sans">
            Transparent, plant-specific investigation workspace. Evaluates competing explanations with supporting, contradictory, and missing evidence.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/resolution">
            <Button variant="outline" size="sm" className="font-mono text-xs">
              Open Retest Ledger →
            </Button>
          </Link>
          <Button variant="primary" size="sm" onClick={() => setIsAddHypoModalOpen(true)}>
            <Plus className="h-3.5 w-3.5 mr-1" />
            Add Hypothesis Node
          </Button>
        </div>
      </div>

      {/* Incident Target Synchronizer Banner */}
      <div className="rounded-xl border border-[#B9DED3] bg-[#EAF2EF] p-4.5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-[#174F49] font-mono text-xs font-bold uppercase">
            <span>Active Case File: {focusedIncident?.incidentCode || "INC-2026-1189"}</span>
            <span>•</span>
            <span
              className={cn(
                focusedIncident?.severity === "critical" && "text-[#D45F5F]",
                focusedIncident?.severity === "warning" && "text-[#D69A36]",
                focusedIncident?.severity === "info" && "text-[#438BB5]"
              )}
            >
              {focusedIncident?.severity.toUpperCase()} PRIORITY
            </span>
            <span>•</span>
            <span className="text-[#263B38]">{focusedIncident?.stageName}</span>
          </div>
          <h3 className="text-sm font-bold text-[#263B38] mt-1">
            {focusedIncident?.title}
          </h3>
          <p className="text-xs text-[#71847E] font-sans mt-0.5">
            Initial Detection: {focusedIncident?.detectedAt} • Telemetry Breach: {focusedIncident?.parameterBreached} recorded at {focusedIncident?.recordedValue} (Statutory Limit: {focusedIncident?.thresholdLimit})
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 text-xs font-mono shrink-0">
          {/* Qualitative Evidence State Counters (No fake AI percentage!) */}
          <div className="rounded-lg bg-[#FFFFFF] px-3.5 py-2 border border-[#E1EAE6] shadow-2xs">
            <span className="text-[#71847E] text-[10px] uppercase block font-sans font-medium">Evidence Balance:</span>
            <div className="flex items-center gap-2.5 mt-0.5 text-[11px]">
              <span className="text-[#27845F] font-bold" title="Potentially Supported">
                {stateCounts.supported} Supported
              </span>
              <span>•</span>
              <span className="text-[#D69A36] font-bold" title="Needs Verification">
                {stateCounts.needsVerification} Verify
              </span>
              <span>•</span>
              <span className="text-[#D45F5F] font-bold" title="Contradicted by Data">
                {stateCounts.contradicted} Refuted
              </span>
            </div>
          </div>

          <div className="w-52">
            <span className="text-[#71847E] text-[10px] uppercase font-sans font-medium block mb-1">
              Switch Case File:
            </span>
            <Select
              value={selectedIncidentId || focusedIncident?.id || ""}
              onChange={(e) => setSelectedIncidentId(e.target.value)}
              className="text-xs font-mono py-1"
            >
              {incidents.map((inc) => (
                <option key={inc.id} value={inc.id}>
                  {inc.incidentCode} ({inc.stageName})
                </option>
              ))}
            </Select>
          </div>
        </div>
      </div>

      {/* Investigation Family Tabs & Qualitative Filters */}
      <div className="space-y-3 bg-[#FFFFFF] p-4 rounded-xl border border-[#E1EAE6] shadow-xs">
        {/* Canonical Investigation Families */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 flex-wrap text-xs">
            <span className="text-[11px] font-mono text-[#71847E] uppercase font-semibold mr-1 flex items-center gap-1">
              <Layers className="h-3.5 w-3.5 text-[#38AFA0]" /> Family:
            </span>
            {(
              [
                { id: "ALL", label: "All Families" },
                { id: "Organic Treatment Response", label: "Organic Response (COD, BOD, DO, F/M)" },
                { id: "Solids Separation & Clarification", label: "Solids Separation (TSS, SVI, MLSS)" },
                { id: "Resource-Intensity & Hydraulic Deviations", label: "Resource & Energy (kWh, m³/h)" },
                { id: "TDS Persistence Screening", label: "TDS Screening" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFamilyFilter(tab.id as InvestigationFamily | "ALL")}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-mono transition-colors",
                  familyFilter === tab.id
                    ? "bg-[#174F49] text-white font-bold shadow-2xs"
                    : "bg-[#F6F9F8] text-[#71847E] hover:text-[#263B38] border border-[#E1EAE6]"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="h-3.5 w-3.5 text-[#71847E] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Search evidence or hypotheses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 text-xs h-8"
            />
          </div>
        </div>

        {/* Qualitative State Filter Pills */}
        <div className="flex items-center gap-2 pt-2 border-t border-[#E1EAE6] flex-wrap text-[11px] font-mono">
          <span className="text-[#71847E] text-[10px] uppercase font-semibold mr-1 flex items-center gap-1">
            <Filter className="h-3 w-3 text-[#71847E]" /> State Filter:
          </span>
          {(
            [
              { label: "ALL STATES", value: "ALL" },
              { label: "POTENTIALLY SUPPORTED", value: "POTENTIALLY_SUPPORTED" },
              { label: "NEEDS VERIFICATION", value: "NEEDS_VERIFICATION" },
              { label: "INSUFFICIENT EVIDENCE", value: "INSUFFICIENT_EVIDENCE" },
              { label: "CONTRADICTED BY DATA", value: "CONTRADICTED_BY_PROCESS_DATA" },
            ] as const
          ).map((item) => (
            <button
              key={item.value}
              onClick={() => setStateFilter(item.value as InvestigationState | "ALL")}
              className={cn(
                "px-2.5 py-1 rounded text-[10px] transition-colors border",
                stateFilter === item.value
                  ? "bg-[#263B38] text-white font-bold border-[#263B38]"
                  : "bg-[#FFFFFF] text-[#71847E] border-[#E1EAE6] hover:bg-[#F6F9F8]"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* COUNTER-EVIDENCE MATRIX (Core Interaction) */}
      <div className="space-y-6">
        {incidentHypotheses.length === 0 ? (
          <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-12 text-center text-[#71847E]">
            <GitBranch className="h-8 w-8 mx-auto text-[#38AFA0] mb-2 opacity-50" />
            <div className="text-xs font-semibold text-[#263B38]">No Hypotheses Match Active Filter</div>
            <p className="text-[11px] text-[#71847E] mt-1">
              Adjust filters or add a new causal hypothesis node to evaluate explanations for this deviation.
            </p>
          </div>
        ) : (
          incidentHypotheses.map((hyp) => {
            const isSupported = hyp.state === "POTENTIALLY_SUPPORTED";
            const isContradicted = hyp.state === "CONTRADICTED_BY_PROCESS_DATA";
            const isNeedsVerify = hyp.state === "NEEDS_VERIFICATION";
            const isInsufficient = hyp.state === "INSUFFICIENT_EVIDENCE";

            return (
              <div
                key={hyp.id}
                className={cn(
                  "rounded-xl border transition-all shadow-xs overflow-hidden",
                  isSupported && "border-[#C5E6D6] bg-[#FFFFFF]",
                  isContradicted && "border-[#F8D7D7] bg-[#FFFFFF]",
                  isNeedsVerify && "border-[#F6E2B3] bg-[#FFFFFF]",
                  isInsufficient && "border-[#E1EAE6] bg-[#FFFFFF]"
                )}
              >
                {/* Hypothesis Header Bar */}
                <div
                  className={cn(
                    "p-4 border-b flex flex-col md:flex-row md:items-center justify-between gap-3",
                    isSupported && "bg-[#EDF7F2]/80 border-[#C5E6D6]",
                    isContradicted && "bg-[#FDF2F2]/80 border-[#F8D7D7]",
                    isNeedsVerify && "bg-[#FEF9EE]/80 border-[#F6E2B3]",
                    isInsufficient && "bg-[#F6F9F8] border-[#E1EAE6]"
                  )}
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-[10px] font-mono font-bold text-[#174F49] bg-[#FFFFFF] px-2 py-0.5 rounded border border-[#E1EAE6]">
                        {hyp.id.toUpperCase()}
                      </span>
                      <span className="text-[10px] font-mono text-[#263B38] font-bold bg-[#FFFFFF] px-2 py-0.5 rounded border border-[#E1EAE6]">
                        {hyp.family}
                      </span>
                      <span className="text-[10px] text-[#71847E] font-sans">
                        Investigator: <strong>{hyp.assignedInvestigator}</strong>
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#263B38] leading-snug">
                      {hyp.title}
                    </h3>
                  </div>

                  {/* Qualitative State & Action Controls */}
                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={cn(
                        "text-[11px] font-mono uppercase px-3 py-1 rounded-md border font-bold flex items-center gap-1.5 shadow-2xs",
                        isSupported && "bg-[#FFFFFF] text-[#27845F] border-[#C5E6D6]",
                        isContradicted && "bg-[#FFFFFF] text-[#D45F5F] border-[#F8D7D7]",
                        isNeedsVerify && "bg-[#FFFFFF] text-[#D69A36] border-[#F6E2B3]",
                        isInsufficient && "bg-[#FFFFFF] text-[#438BB5] border-[#D1E6F3]"
                      )}
                    >
                      {isSupported && <CheckCircle2 className="h-3.5 w-3.5" />}
                      {isContradicted && <XCircle className="h-3.5 w-3.5" />}
                      {isNeedsVerify && <AlertCircle className="h-3.5 w-3.5" />}
                      {isInsufficient && <HelpCircle className="h-3.5 w-3.5" />}
                      {hyp.state.replace(/_/g, " ")}
                    </span>

                    {/* Quick State Transition Selector */}
                    <Select
                      value={hyp.state}
                      onChange={(e) => updateHypothesisState(hyp.id, e.target.value as InvestigationState)}
                      className="text-[11px] font-mono py-1 w-44 h-8 bg-white"
                    >
                      <option value="POTENTIALLY_SUPPORTED">✓ Potentially Supported</option>
                      <option value="NEEDS_VERIFICATION">? Needs Verification</option>
                      <option value="INSUFFICIENT_EVIDENCE">○ Insufficient Evidence</option>
                      <option value="CONTRADICTED_BY_PROCESS_DATA">✗ Contradicted by Data</option>
                    </Select>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedHypo(hyp)}
                      className="text-xs h-8"
                    >
                      Audit Trail <ChevronRight className="h-3.5 w-3.5 ml-1" />
                    </Button>
                  </div>
                </div>

                {/* Primary Corroborating Baseline Statement */}
                <div className="px-5 py-3 bg-[#F6F9F8] border-b border-[#E1EAE6] text-xs font-sans flex items-start gap-2">
                  <span className="text-[10px] uppercase font-mono text-[#71847E] font-bold shrink-0 pt-0.5">
                    Primary Baseline Deviation:
                  </span>
                  <p className="text-[#263B38] text-[11px] leading-relaxed">
                    {hyp.primaryEvidence}
                  </p>
                </div>

                {/* THE THREE EVIDENCE COLUMNS (Side-by-Side) */}
                <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-[#E1EAE6] text-xs">
                  {/* COLUMN A: Supporting Evidence */}
                  <div className="p-4 bg-[#FFFFFF] flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-[#E1EAE6] pb-2">
                        <span className="text-[11px] font-bold uppercase tracking-wide text-[#27845F] flex items-center gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#27845F]" />
                          Supporting Evidence ({hyp.supportingEvidence?.length || 0})
                        </span>
                        <button
                          onClick={() => openEvidenceModal(hyp.id, "supporting")}
                          className="text-[10px] font-mono text-[#174F49] hover:text-[#38AFA0] flex items-center gap-0.5 font-medium"
                        >
                          <Plus className="h-3 w-3" /> Add Record
                        </button>
                      </div>

                      {(!hyp.supportingEvidence || hyp.supportingEvidence.length === 0) ? (
                        <div className="rounded-lg border border-dashed border-[#E1EAE6] p-4 text-center text-[#71847E] text-[11px]">
                          No supporting records currently attached.
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {hyp.supportingEvidence.map((ev) => (
                            <div
                              key={ev.id}
                              className="rounded-lg border border-[#C5E6D6] bg-[#EDF7F2]/50 p-2.5 space-y-1.5 shadow-2xs"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-[9px] font-mono font-bold text-[#27845F] bg-[#FFFFFF] px-1.5 py-0.5 rounded border border-[#C5E6D6]">
                                  {ev.provenanceStatus}
                                </span>
                                <span className="text-[10px] font-mono text-[#71847E]">
                                  {ev.timestamp}
                                </span>
                              </div>
                              <div className="font-semibold text-[#263B38] text-xs">{ev.title}</div>
                              {ev.value && (
                                <div className="text-[11px] font-mono text-[#174F49] font-bold">
                                  {ev.parameter}: {ev.value} {ev.unit}
                                </div>
                              )}
                              <div className="text-[10px] text-[#71847E] font-sans flex items-center justify-between pt-1 border-t border-[#C5E6D6]/60">
                                <span className="truncate max-w-[200px]" title={ev.samplingPoint}>
                                  {ev.samplingPoint}
                                </span>
                                {ev.recordUrl && (
                                  <Link
                                    href={ev.recordUrl}
                                    className="text-[#174F49] hover:underline flex items-center gap-0.5 shrink-0"
                                  >
                                    View <ExternalLink className="h-2.5 w-2.5" />
                                  </Link>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* COLUMN B: Contradictory Evidence */}
                  <div className="p-4 bg-[#FFFFFF] flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-[#E1EAE6] pb-2">
                        <span className="text-[11px] font-bold uppercase tracking-wide text-[#D45F5F] flex items-center gap-1.5">
                          <XCircle className="h-3.5 w-3.5 text-[#D45F5F]" />
                          Contradictory Evidence ({hyp.contradictingEvidence?.length || 0})
                        </span>
                        <button
                          onClick={() => openEvidenceModal(hyp.id, "contradicting")}
                          className="text-[10px] font-mono text-[#174F49] hover:text-[#38AFA0] flex items-center gap-0.5 font-medium"
                        >
                          <Plus className="h-3 w-3" /> Add Record
                        </button>
                      </div>

                      {(!hyp.contradictingEvidence || hyp.contradictingEvidence.length === 0) ? (
                        <div className="rounded-lg border border-dashed border-[#E1EAE6] p-4 text-center text-[#71847E] text-[11px]">
                          No contradictory physical records logged yet.
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {hyp.contradictingEvidence.map((ev) => (
                            <div
                              key={ev.id}
                              className="rounded-lg border border-[#F8D7D7] bg-[#FDF2F2]/50 p-2.5 space-y-1.5 shadow-2xs"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-[9px] font-mono font-bold text-[#D45F5F] bg-[#FFFFFF] px-1.5 py-0.5 rounded border border-[#F8D7D7]">
                                  {ev.provenanceStatus}
                                </span>
                                <span className="text-[10px] font-mono text-[#71847E]">
                                  {ev.timestamp}
                                </span>
                              </div>
                              <div className="font-semibold text-[#263B38] text-xs">{ev.title}</div>
                              {ev.value && (
                                <div className="text-[11px] font-mono text-[#D45F5F] font-bold">
                                  {ev.parameter}: {ev.value} {ev.unit}
                                </div>
                              )}
                              <div className="text-[10px] text-[#71847E] font-sans flex items-center justify-between pt-1 border-t border-[#F8D7D7]/60">
                                <span className="truncate max-w-[200px]" title={ev.samplingPoint}>
                                  {ev.samplingPoint}
                                </span>
                                {ev.recordUrl && (
                                  <Link
                                    href={ev.recordUrl}
                                    className="text-[#174F49] hover:underline flex items-center gap-0.5 shrink-0"
                                  >
                                    View <ExternalLink className="h-2.5 w-2.5" />
                                  </Link>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* COLUMN C: Missing Evidence & Matrix-to-Ledger Work Order Dispatch */}
                  <div className="p-4 bg-[#FFFFFF] flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-[#E1EAE6] pb-2">
                        <span className="text-[11px] font-bold uppercase tracking-wide text-[#D69A36] flex items-center gap-1.5">
                          <AlertCircle className="h-3.5 w-3.5 text-[#D69A36]" />
                          Missing Evidence Requirements ({hyp.missingEvidence?.length || 0})
                        </span>
                        <button
                          onClick={() => openMissingModal(hyp.id)}
                          className="text-[10px] font-mono text-[#174F49] hover:text-[#38AFA0] flex items-center gap-0.5 font-medium"
                        >
                          <Plus className="h-3 w-3" /> Log Missing
                        </button>
                      </div>

                      {(!hyp.missingEvidence || hyp.missingEvidence.length === 0) ? (
                        <div className="rounded-lg border border-dashed border-[#E1EAE6] p-4 text-center text-[#71847E] text-[11px]">
                          All required diagnostic data fields are accounted for.
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {hyp.missingEvidence.map((m) => {
                            const isDispatched = Boolean(m.assignedWorkOrderId);
                            const linkedCapa = capaActions.find((c) => c.id === m.assignedWorkOrderId);

                            return (
                              <div
                                key={m.id}
                                className="rounded-lg border border-[#F6E2B3] bg-[#FEF9EE]/60 p-2.5 space-y-2 shadow-2xs"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-[9px] font-mono font-bold text-[#D69A36] bg-[#FFFFFF] px-1.5 py-0.5 rounded border border-[#F6E2B3]">
                                    MISSING METRIC
                                  </span>
                                  <span className="text-[10px] font-mono text-[#71847E]">
                                    Target: {m.targetSamplingPoint}
                                  </span>
                                </div>

                                <div>
                                  <div className="font-bold text-[#263B38] text-xs">{m.parameter}</div>
                                  <div className="text-[11px] text-[#71847E] font-sans mt-0.5 leading-snug">
                                    {m.requiredRecord}
                                  </div>
                                </div>

                                <div className="text-[10px] text-[#263B38] bg-[#FFFFFF] p-2 rounded border border-[#F6E2B3] font-sans">
                                  <span className="font-bold block text-[9px] uppercase font-mono text-[#71847E]">Diagnostic Purpose:</span>
                                  {m.diagnosticPurpose}
                                </div>

                                {/* Matrix-to-Ledger Dispatch Button */}
                                <div className="pt-1 border-t border-[#F6E2B3] flex items-center justify-between">
                                  {isDispatched ? (
                                    <Link
                                      href="/resolution"
                                      className="text-[10px] font-mono text-[#27845F] font-bold flex items-center gap-1 hover:underline"
                                    >
                                      <CheckCircle2 className="h-3 w-3" />
                                      {linkedCapa?.code || "Work Order Active"} → Retest Ledger
                                    </Link>
                                  ) : (
                                    <Button
                                      variant="secondary"
                                      size="sm"
                                      onClick={() => openDispatchModal(hyp.id, m)}
                                      className="text-[10px] font-mono py-1 h-7 text-[#174F49] hover:bg-[#174F49] hover:text-white transition-colors"
                                    >
                                      <Send className="h-2.5 w-2.5 mr-1" />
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
                </div>

                {/* NEXT USEFUL EVIDENCE RECOMMENDED (Grounded Recommendation Panel) */}
                {hyp.nextRecommendation && (
                  <div className="p-4 bg-[#F6F9F8] border-t border-[#E1EAE6] flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase font-mono font-bold text-[#174F49] bg-[#EAF2EF] px-2 py-0.5 rounded border border-[#B9DED3] flex items-center gap-1">
                          <Sparkles className="h-3 w-3 text-[#38AFA0]" /> Next Useful Evidence Recommended:
                        </span>
                        <span className="text-[10px] font-mono text-[#D69A36] font-semibold">
                          Urgency: {hyp.nextRecommendation.urgency}
                        </span>
                      </div>
                      <p className="text-[#263B38] font-medium text-xs leading-relaxed">
                        {hyp.nextRecommendation.recommendationText}
                      </p>
                      <p className="text-[11px] text-[#71847E] font-sans">
                        <strong>Diagnostic Utility:</strong> {hyp.nextRecommendation.diagnosticUtility}
                      </p>
                    </div>

                    <div className="shrink-0">
                      <Link href="/resolution">
                        <Button variant="primary" size="sm" className="text-xs">
                          Proceed to Retest Ledger →
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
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
        <form onSubmit={handleCreateHypothesis} className="space-y-3.5 text-xs">
          <div>
            <label className="text-[11px] font-medium text-[#263B38] block mb-1">
              Hypothesis Statement <span className="text-[#D45F5F]">*</span>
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
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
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
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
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
            <label className="text-[11px] font-medium text-[#263B38] block mb-1">
              Primary Corroborating Baseline Deviation <span className="text-[#D45F5F]">*</span>
            </label>
            <Input
              placeholder="e.g. PLC motor current dropped to 0A with vibration spike on bearing"
              value={newPrimaryEvidence}
              onChange={(e) => setNewPrimaryEvidence(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="text-[11px] font-medium text-[#263B38] block mb-1">
              Field Notes / Plant Context
            </label>
            <Input
              placeholder="Cite telemetry tags, lab titration logs, or physical inspection notes"
              value={newSupportingData}
              onChange={(e) => setNewSupportingData(e.target.value)}
            />
          </div>

          <div>
            <label className="text-[11px] font-medium text-[#263B38] block mb-1">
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
        <form onSubmit={handleSubmitEvidence} className="space-y-3.5 text-xs">
          <div>
            <label className="text-[11px] font-medium text-[#263B38] block mb-1">
              Evidence Record Title <span className="text-[#D45F5F]">*</span>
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
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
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
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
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
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">Parameter</label>
              <Input
                value={evidenceParameter}
                onChange={(e) => setEvidenceParameter(e.target.value)}
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">Measurement Value</label>
              <Input
                value={evidenceValue}
                placeholder="e.g. 1.55"
                onChange={(e) => setEvidenceValue(e.target.value)}
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">Unit</label>
              <Input
                value={evidenceUnit}
                onChange={(e) => setEvidenceUnit(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">Sampling Point</label>
              <Input
                value={evidenceSamplingPoint}
                onChange={(e) => setEvidenceSamplingPoint(e.target.value)}
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">Source Reference / Tag</label>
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
        <form onSubmit={handleSubmitMissingEvidence} className="space-y-3.5 text-xs">
          <div>
            <label className="text-[11px] font-medium text-[#263B38] block mb-1">
              Missing Parameter Name <span className="text-[#D45F5F]">*</span>
            </label>
            <Input
              placeholder="e.g. Influent Soluble COD / F/M Ratio"
              value={missingParam}
              onChange={(e) => setMissingParam(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="text-[11px] font-medium text-[#263B38] block mb-1">
              Required Operational Record <span className="text-[#D45F5F]">*</span>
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
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
                Target Sampling Point
              </label>
              <Input
                placeholder="e.g. Equalization Basin Outfall"
                value={missingSamplingPoint}
                onChange={(e) => setMissingSamplingPoint(e.target.value)}
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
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
            <label className="text-[11px] font-medium text-[#263B38] block mb-1">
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
          <form onSubmit={handleDispatchWorkOrder} className="space-y-3.5 text-xs">
            <div className="rounded-lg bg-[#EAF2EF] p-3 border border-[#B9DED3]">
              <span className="text-[10px] uppercase font-mono font-bold text-[#174F49] block">
                Target Evidence Requirement:
              </span>
              <div className="text-xs font-bold text-[#263B38] mt-0.5">{targetMissingItem.parameter}</div>
              <div className="text-[11px] text-[#71847E] font-sans mt-0.5">{targetMissingItem.requiredRecord}</div>
              <div className="text-[10px] font-mono text-[#174F49] mt-1 pt-1 border-t border-[#B9DED3]/60">
                Traceable to Hypothesis: {targetHypoId.toUpperCase()} • Incident: {focusedIncident?.incidentCode}
              </div>
            </div>

            <div>
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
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
                <label className="text-[11px] font-medium text-[#263B38] block mb-1">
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
                <label className="text-[11px] font-medium text-[#263B38] block mb-1">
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

            <div className="text-[10px] text-[#71847E] bg-[#F6F9F8] p-2.5 rounded border border-[#E1EAE6] font-sans">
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
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] p-3 shadow-2xs">
                <span className="text-[10px] uppercase font-mono text-[#71847E] block">Canonical Family</span>
                <span className="font-bold text-[#174F49] text-sm mt-0.5 block">{selectedHypo.family}</span>
              </div>
              <div className="rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] p-3 shadow-2xs">
                <span className="text-[10px] uppercase font-mono text-[#71847E] block">Qualitative State</span>
                <span className="font-bold text-[#263B38] text-sm mt-0.5 block">{selectedHypo.state.replace(/_/g, " ")}</span>
              </div>
            </div>

            <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-4 shadow-2xs">
              <span className="text-[10px] uppercase font-mono text-[#71847E] block font-semibold">
                Primary Physical Evidence
              </span>
              <p className="text-[#263B38] text-xs mt-1 leading-relaxed">
                {selectedHypo.primaryEvidence}
              </p>
            </div>

            {/* Audit History Timeline */}
            <div className="space-y-2">
              <h5 className="text-[11px] font-bold uppercase tracking-wide text-[#174F49] flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#38AFA0]" />
                Investigation Activity Timeline ({selectedHypo.auditHistory?.length || 0} Events)
              </h5>

              <div className="rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] p-3 space-y-2">
                {(selectedHypo.auditHistory || []).map((ev, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs pb-2 border-b border-[#E1EAE6] last:border-0 last:pb-0">
                    <div className="h-2 w-2 rounded-full bg-[#38AFA0] mt-1.5 shrink-0" />
                    <div>
                      <div className="font-medium text-[#263B38]">{ev.action}</div>
                      <div className="text-[10px] text-[#71847E] font-mono mt-0.5">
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
