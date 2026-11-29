"use client";

import * as React from "react";
import {
  Search,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Plus,
  GitBranch,
  ShieldAlert,
  ArrowRight,
  Filter,
  FileText,
  UserCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Drawer } from "@/components/ui/drawer";
import { Input, Select } from "@/components/ui/input";
import { useAppStore } from "@/lib/store/app-store";
import { Hypothesis } from "@/types";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function InvestigationPage() {
  const {
    hypotheses,
    incidents,
    selectedIncidentId,
    setSelectedIncidentId,
    addHypothesis,
    updateHypothesisStatus,
    addToast,
  } = useAppStore();

  const [selectedHypo, setSelectedHypo] = React.useState<Hypothesis | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const [filterStatus, setFilterStatus] = React.useState<"ALL" | "verified" | "investigating" | "disproven">("ALL");
  const [searchQuery, setSearchQuery] = React.useState("");

  // New hypothesis form state
  const [newTitle, setNewTitle] = React.useState("");
  const [newDomain, setNewDomain] = React.useState<Hypothesis["domain"]>("Mechanical Failure");
  const [newLikelihood, setNewLikelihood] = React.useState(60);
  const [newPrimaryEvidence, setNewPrimaryEvidence] = React.useState("");
  const [newSupportingData, setNewSupportingData] = React.useState("");
  const [newInvestigator, setNewInvestigator] = React.useState("Tariqul Islam (Lead Chemist)");

  // Active focused incident
  const focusedIncident = incidents.find((i) => i.id === selectedIncidentId) || incidents[0];

  // Hypotheses matching current incident & filters
  const incidentHypotheses = hypotheses.filter((h) => {
    // If hypothesis has incidentId, match it; otherwise show default
    const matchesIncident = !h.incidentId || h.incidentId === focusedIncident?.id;
    const matchesStatus = filterStatus === "ALL" || h.status === filterStatus;
    const matchesSearch =
      h.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.primaryEvidence.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.assignedInvestigator.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesIncident && matchesStatus && matchesSearch;
  });

  // Calculate highest causal certainty for active incident
  const highestCertainty = hypotheses
    .filter((h) => !h.incidentId || h.incidentId === focusedIncident?.id)
    .reduce((max, h) => (h.status === "verified" ? Math.max(max, h.likelihood) : max), 0);

  const handleCreateHypothesis = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newPrimaryEvidence.trim()) {
      addToast({
        title: "Required Fields Missing",
        description: "Please provide a hypothesis statement and primary evidence.",
        type: "warning",
      });
      return;
    }

    addHypothesis({
      incidentId: focusedIncident?.id || "inc-01",
      title: newTitle.trim(),
      domain: newDomain,
      likelihood: Number(newLikelihood),
      status: "investigating",
      primaryEvidence: newPrimaryEvidence.trim(),
      supportingData: newSupportingData.trim() || "Initial sensor correlation documented during shift inspection.",
      assignedInvestigator: newInvestigator,
    });

    setIsAddModalOpen(false);
    setNewTitle("");
    setNewPrimaryEvidence("");
    setNewSupportingData("");
    setNewLikelihood(60);
  };

  const handleStatusChange = (hypoId: string, status: "verified" | "investigating" | "disproven", e: React.MouseEvent) => {
    e.stopPropagation();
    updateHypothesisStatus(hypoId, status);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E1EAE6] pb-4">
        <div>
          <h1 className="text-base font-bold uppercase tracking-wide text-[#174F49] flex items-center gap-2">
            <Search className="h-5 w-5 text-[#38AFA0]" />
            Causal Investigation & Hypothesis Matrix
          </h1>
          <p className="mt-1 text-xs text-[#71847E] font-sans">
            Multi-hypothesis causal tree, timeline correlation, and Bayesian physical evidence weighting.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="primary" size="sm" onClick={() => setIsAddModalOpen(true)}>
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
            Initial Detection: {focusedIncident?.detectedAt} • Telemetry breach detected on online sensors.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono shrink-0">
          <div className="rounded-lg bg-[#FFFFFF] px-3.5 py-2 border border-[#E1EAE6] shadow-2xs">
            <span className="text-[#71847E] text-[10px] uppercase block">Causal Certainty</span>
            <span className="text-[#27845F] font-bold">
              {highestCertainty > 0 ? `${highestCertainty}% High Certainty` : "Under Multi-Branch Review"}
            </span>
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

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FFFFFF] p-3 rounded-xl border border-[#E1EAE6] shadow-xs">
        <div className="relative w-full sm:w-72">
          <Search className="h-3.5 w-3.5 text-[#71847E] absolute left-2.5 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Search hypotheses or investigators..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 text-xs h-8"
          />
        </div>

        <div className="flex items-center gap-1 border border-[#E1EAE6] rounded-lg p-0.5 bg-[#F6F9F8] text-[11px] font-mono">
          <Filter className="h-3 w-3 text-[#71847E] ml-1.5 mr-0.5" />
          {(
            [
              { label: "ALL", value: "ALL" },
              { label: "VERIFIED", value: "verified" },
              { label: "INVESTIGATING", value: "investigating" },
              { label: "DISPROVEN", value: "disproven" },
            ] as const
          ).map((item) => (
            <button
              key={item.value}
              onClick={() => setFilterStatus(item.value)}
              className={cn(
                "px-2.5 py-1 rounded text-[10px] transition-colors",
                filterStatus === item.value
                  ? "bg-[#FFFFFF] text-[#174F49] font-bold shadow-2xs"
                  : "text-[#71847E] hover:text-[#263B38]"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Causal Graph / Evidence Cards Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {incidentHypotheses.length === 0 ? (
          <div className="col-span-2 rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-12 text-center text-[#71847E]">
            <GitBranch className="h-8 w-8 mx-auto text-[#38AFA0] mb-2 opacity-50" />
            <div className="text-xs font-semibold text-[#263B38]">No Hypotheses Match Filter</div>
            <p className="text-[11px] text-[#71847E] mt-1">
              Add a new causal branch node to investigate root cause scenarios for this incident.
            </p>
          </div>
        ) : (
          incidentHypotheses.map((hyp) => {
            const isVerified = hyp.status === "verified";
            const isDisproven = hyp.status === "disproven";

            return (
              <div
                key={hyp.id}
                onClick={() => setSelectedHypo(hyp)}
                className={cn(
                  "rounded-xl border p-5 transition-all cursor-pointer hover:border-[#38AFA0] select-none shadow-xs flex flex-col justify-between",
                  isVerified && "border-[#C5E6D6] bg-[#EDF7F2]/60",
                  isDisproven && "border-[#E1EAE6] bg-[#F6F9F8] opacity-80",
                  !isVerified && !isDisproven && "border-[#F6E2B3] bg-[#FEF9EE]/60"
                )}
              >
                <div>
                  <div className="flex items-center justify-between border-b border-[#E1EAE6] pb-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold text-[#174F49] bg-[#FFFFFF] px-2 py-0.5 rounded border border-[#E1EAE6]">
                        {hyp.id.toUpperCase()}
                      </span>
                      <span className="text-[10px] font-mono text-[#71847E] bg-[#FFFFFF] px-2 py-0.5 rounded border border-[#E1EAE6]">
                        {hyp.domain}
                      </span>
                    </div>

                    <span
                      className={cn(
                        "text-[10px] font-mono uppercase px-2 py-0.5 rounded border font-medium flex items-center gap-1",
                        isVerified && "bg-[#FFFFFF] text-[#27845F] border-[#C5E6D6]",
                        isDisproven && "bg-[#FFFFFF] text-[#71847E] border-[#E1EAE6]",
                        !isVerified && !isDisproven && "bg-[#FFFFFF] text-[#D69A36] border-[#F6E2B3]"
                      )}
                    >
                      {isVerified && <CheckCircle2 className="h-3 w-3" />}
                      {isDisproven && <XCircle className="h-3 w-3" />}
                      {!isVerified && !isDisproven && <HelpCircle className="h-3 w-3" />}
                      {hyp.status.toUpperCase()}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-[#263B38] leading-snug">
                    {hyp.title}
                  </h4>

                  {/* Likelihood Bar */}
                  <div className="mt-3">
                    <div className="flex justify-between text-[10px] font-mono text-[#71847E] mb-1">
                      <span>Causal Probability Weight</span>
                      <span className={isVerified ? "text-[#27845F] font-bold" : "text-[#263B38] font-bold"}>
                        {hyp.likelihood}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-[#EAF2EF] rounded-full overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-300",
                          isVerified ? "bg-[#27845F]" : isDisproven ? "bg-[#71847E]" : "bg-[#D69A36]"
                        )}
                        style={{ width: `${hyp.likelihood}%` }}
                      />
                    </div>
                  </div>

                  {/* Primary Evidence */}
                  <div className="mt-3 rounded-lg bg-[#FFFFFF] p-3 border border-[#E1EAE6] text-xs font-sans">
                    <span className="text-[10px] uppercase font-mono text-[#71847E] block font-medium">
                      Primary Physical Evidence:
                    </span>
                    <p className="text-[#263B38] text-[11px] mt-0.5 leading-relaxed">
                      {hyp.primaryEvidence}
                    </p>
                  </div>
                </div>

                {/* Footer and Interactive Status Quick Buttons */}
                <div className="mt-4 pt-3 border-t border-[#E1EAE6] space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-mono text-[#71847E]">
                    <span>Investigator: {hyp.assignedInvestigator}</span>
                    <span className="text-[#174F49] font-medium hover:text-[#38AFA0] flex items-center">
                      Examine Node <ArrowRight className="h-3 w-3 ml-0.5" />
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 pt-1">
                    <span className="text-[9px] font-mono uppercase text-[#71847E] mr-1">
                      Quick Status:
                    </span>
                    <button
                      type="button"
                      onClick={(e) => handleStatusChange(hyp.id, "verified", e)}
                      className={cn(
                        "px-2 py-0.5 text-[9px] font-mono rounded border transition-colors",
                        hyp.status === "verified"
                          ? "bg-[#27845F] text-white border-[#27845F]"
                          : "bg-white text-[#27845F] border-[#C5E6D6] hover:bg-[#EDF7F2]"
                      )}
                    >
                      ✓ Verify
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleStatusChange(hyp.id, "investigating", e)}
                      className={cn(
                        "px-2 py-0.5 text-[9px] font-mono rounded border transition-colors",
                        hyp.status === "investigating"
                          ? "bg-[#D69A36] text-white border-[#D69A36]"
                          : "bg-white text-[#D69A36] border-[#F6E2B3] hover:bg-[#FEF9EE]"
                      )}
                    >
                      ? Investigate
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleStatusChange(hyp.id, "disproven", e)}
                      className={cn(
                        "px-2 py-0.5 text-[9px] font-mono rounded border transition-colors",
                        hyp.status === "disproven"
                          ? "bg-[#71847E] text-white border-[#71847E]"
                          : "bg-white text-[#71847E] border-[#E1EAE6] hover:bg-[#F6F9F8]"
                      )}
                    >
                      ✗ Disprove
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Hypothesis Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Investigation Hypothesis Node"
        description="Introduce a new causal branch into the incident reasoning graph."
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button variant="secondary" size="sm" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleCreateHypothesis}>
              Insert Node into Graph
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
              placeholder="e.g. Sludge return pump impeller clogging reducing RAS volume"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
                Root Domain Category
              </label>
              <Select
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value as Hypothesis["domain"])}
              >
                <option value="Mechanical Failure">Mechanical Failure</option>
                <option value="Chemical Shock Load">Chemical Shock Load</option>
                <option value="Biological Inactivation">Biological Inactivation</option>
                <option value="Operator Error">Operator Error</option>
              </Select>
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
                Initial Likelihood ({newLikelihood}%)
              </label>
              <input
                type="range"
                min="5"
                max="95"
                value={newLikelihood}
                onChange={(e) => setNewLikelihood(Number(e.target.value))}
                className="w-full accent-[#38AFA0] cursor-pointer h-2 bg-[#EAF2EF] rounded-lg mt-2"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-medium text-[#263B38] block mb-1">
              Primary Corroborating Evidence <span className="text-[#D45F5F]">*</span>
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
              Supporting Field Notes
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

      {/* Selected Hypothesis Details & Evidence Deep-Dive Drawer */}
      {selectedHypo && (
        <Drawer
          isOpen={!!selectedHypo}
          onClose={() => setSelectedHypo(null)}
          title={`Hypothesis Analysis: ${selectedHypo.id.toUpperCase()}`}
          subtitle={selectedHypo.title}
          badge={{
            label: selectedHypo.status.toUpperCase(),
            variant:
              selectedHypo.status === "verified"
                ? "success"
                : selectedHypo.status === "disproven"
                ? "neutral"
                : "warning",
          }}
          size="lg"
          footer={
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    updateHypothesisStatus(selectedHypo.id, "verified");
                    setSelectedHypo((prev) => (prev ? { ...prev, status: "verified", likelihood: 100 } : null));
                  }}
                  className={cn(selectedHypo.status === "verified" && "bg-[#EDF7F2] text-[#27845F]")}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                  Mark Verified
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    updateHypothesisStatus(selectedHypo.id, "disproven");
                    setSelectedHypo((prev) => (prev ? { ...prev, status: "disproven", likelihood: 5 } : null));
                  }}
                  className={cn(selectedHypo.status === "disproven" && "bg-[#FDF2F2] text-[#D45F5F]")}
                >
                  <XCircle className="h-3.5 w-3.5 mr-1" />
                  Mark Disproven
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <Link href="/resolution">
                  <Button variant="primary" size="sm">
                    Proceed to CAPA Resolution →
                  </Button>
                </Link>
                <Button variant="secondary" size="sm" onClick={() => setSelectedHypo(null)}>
                  Close
                </Button>
              </div>
            </div>
          }
        >
          <div className="space-y-4 text-xs">
            {/* Status & Probability Bar */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] p-3 shadow-2xs">
                <span className="text-[10px] uppercase font-mono text-[#71847E] block">Hypothesis Status</span>
                <span className="font-bold text-[#263B38] text-sm mt-0.5 block">
                  {selectedHypo.status.toUpperCase()}
                </span>
              </div>
              <div className="rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] p-3 shadow-2xs">
                <span className="text-[10px] uppercase font-mono text-[#71847E] block">Likelihood Weight</span>
                <span className="text-[#27845F] font-mono font-bold text-sm mt-0.5 block">
                  {selectedHypo.likelihood}% Probability
                </span>
              </div>
              <div className="rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] p-3 shadow-2xs">
                <span className="text-[10px] uppercase font-mono text-[#71847E] block">Root Domain</span>
                <span className="font-bold text-[#174F49] text-sm mt-0.5 block">
                  {selectedHypo.domain}
                </span>
              </div>
            </div>

            {/* Primary Physical Evidence */}
            <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-4 shadow-2xs">
              <span className="text-[10px] uppercase font-mono text-[#71847E] block font-semibold">
                Primary Physical Evidence
              </span>
              <p className="text-[#263B38] text-xs mt-1 leading-relaxed">
                {selectedHypo.primaryEvidence}
              </p>
              <div className="text-[11px] text-[#71847E] mt-3 pt-2.5 border-t border-[#E1EAE6]">
                Supporting Data: {selectedHypo.supportingData}
              </div>
            </div>

            {/* Supporting Evidence Chain */}
            <div className="space-y-2">
              <h5 className="text-[11px] font-bold uppercase tracking-wide text-[#174F49] flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-[#38AFA0]" />
                Corroborating Evidence Chain ({selectedHypo.supportingEvidence?.length || 0} Records)
              </h5>

              {(!selectedHypo.supportingEvidence || selectedHypo.supportingEvidence.length === 0) ? (
                <div className="rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] p-4 text-center text-[#71847E] text-[11px]">
                  No external lab or telemetry records attached yet.
                </div>
              ) : (
                <div className="space-y-2">
                  {selectedHypo.supportingEvidence.map((ev) => (
                    <div
                      key={ev.id}
                      className="rounded-xl border border-[#C5E6D6] bg-[#EDF7F2]/60 p-3 flex items-center justify-between text-xs shadow-2xs"
                    >
                      <div>
                        <div className="font-semibold text-[#263B38]">{ev.title}</div>
                        <div className="text-[10px] text-[#71847E] font-mono mt-0.5">
                          Source: {ev.source} • {ev.timestamp}
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-[#27845F] font-bold bg-[#FFFFFF] px-2.5 py-0.5 rounded-full border border-[#C5E6D6]">
                        {ev.confidence} Confidence
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Contradicting Evidence (if any) */}
            {selectedHypo.contradictingEvidence && selectedHypo.contradictingEvidence.length > 0 && (
              <div className="space-y-2">
                <h5 className="text-[11px] font-bold uppercase tracking-wide text-[#D45F5F] flex items-center gap-1.5">
                  <ShieldAlert className="h-3.5 w-3.5 text-[#D45F5F]" />
                  Refuting / Contradicting Physical Evidence ({selectedHypo.contradictingEvidence.length})
                </h5>
                <div className="space-y-2">
                  {selectedHypo.contradictingEvidence.map((ev) => (
                    <div
                      key={ev.id}
                      className="rounded-xl border border-[#F8D7D7] bg-[#FDF2F2]/60 p-3 flex items-center justify-between text-xs shadow-2xs"
                    >
                      <div>
                        <div className="font-semibold text-[#263B38]">{ev.title}</div>
                        <div className="text-[10px] text-[#71847E] font-mono mt-0.5">
                          Source: {ev.source} • {ev.timestamp}
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-[#D45F5F] font-bold bg-[#FFFFFF] px-2.5 py-0.5 rounded-full border border-[#F8D7D7]">
                        Refuted
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-xl bg-[#F6F9F8] p-3 border border-[#E1EAE6] flex items-center justify-between text-[11px] font-mono text-[#71847E]">
              <span className="flex items-center gap-1.5">
                <UserCheck className="h-3.5 w-3.5 text-[#38AFA0]" />
                Assigned Forensic Investigator:
              </span>
              <span className="font-bold text-[#263B38]">{selectedHypo.assignedInvestigator}</span>
            </div>
          </div>
        </Drawer>
      )}
    </div>
  );
}
