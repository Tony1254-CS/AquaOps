"use client";

import * as React from "react";
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  AlertTriangle,
  Clock,
  ShieldCheck,
  Award,
  Plus,
  Search,
  Filter,
  FlaskConical,
  ExternalLink,
  Layers,
  ArrowRight,
  GitBranch,
  ShieldAlert,
  FileCheck,
  FileText,
} from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Drawer } from "@/components/ui/drawer";
import { Pagination } from "@/components/ui/pagination";
import { Input, Select } from "@/components/ui/input";
import { GizEvidencePackModal } from "@/components/evidence/giz-evidence-pack-modal";
import { useAppStore } from "@/lib/store/app-store";
import { CapaAction, ScientificResolutionState, EvidenceProvenance } from "@/types";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function ResolutionPage() {
  const {
    capaActions,
    incidents,
    plant,
    createCapaAction,
    recordScientificRetest,
    signOffDoeAttestation,
    setSelectedIncidentId,
    addToast,
  } = useAppStore();

  const [searchQuery, setSearchQuery] = React.useState("");
  const [resolutionFilter, setResolutionFilter] = React.useState<"ALL" | ScientificResolutionState>("ALL");
  const [typeFilter, setTypeFilter] = React.useState<string>("ALL");

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
  const [isRetestModalOpen, setIsRetestModalOpen] = React.useState(false);
  const [isSignoffModalOpen, setIsSignoffModalOpen] = React.useState(false);
  const [isEvidencePackOpen, setIsEvidencePackOpen] = React.useState(false);
  const [selectedCapa, setSelectedCapa] = React.useState<CapaAction | null>(null);
  const [inspectCapa, setInspectCapa] = React.useState<CapaAction | null>(null);

  // Pagination states
  const [capaPage, setCapaPage] = React.useState(1);
  const [capaPageSize, setCapaPageSize] = React.useState(6);

  // Form: Create Work Order
  const [newTitle, setNewTitle] = React.useState("");
  const [newIncidentId, setNewIncidentId] = React.useState(incidents[0]?.id || "inc-01");
  const [newStage, setNewStage] = React.useState("Aeration Basins (Activated Sludge)");
  const [newType, setNewType] = React.useState<"Corrective" | "Preventive">("Corrective");
  const [newPriority, setNewPriority] = React.useState<"P1 - Critical" | "P2 - High" | "P3 - Normal">("P1 - Critical");
  const [newOwner, setNewOwner] = React.useState("Tariqul Islam (Lead Chemist)");
  const [newDeadline, setNewDeadline] = React.useState("2026-12-05");
  const [newNotes, setNewNotes] = React.useState("");

  // Form: Retest Verification with 8-Point Comparability Engine
  const [retestParam, setRetestParam] = React.useState("COD (Effluent)");
  const [retestValue, setRetestValue] = React.useState("168.0");
  const [retestUnit, setRetestUnit] = React.useState("mg/L");
  const [retestLimit, setRetestLimit] = React.useState("200.0");
  const [retestSamplingPoint, setRetestSamplingPoint] = React.useState("Station 01 Final Outfall Weir");
  const [retestMethod, setRetestMethod] = React.useState("APHA 5220-B Closed Reflux Titrimetric");
  const [retestSampleType] = React.useState("24h Flow-Weighted Composite");
  const [retestProvenance, setRetestProvenance] = React.useState<EvidenceProvenance>("VERIFIED_BENCH");
  const [retestTester, setRetestTester] = React.useState("Tariqul Islam (Lead Chemist)");

  // Comparability Check Simulator Toggles
  const [reportingWindowValid, setReportingWindowValid] = React.useState(true);
  const [methodCompatible, setMethodCompatible] = React.useState(true);
  const [sampleTypeMatched, setSampleTypeMatched] = React.useState(true);
  const [metadataComplete, setMetadataComplete] = React.useState(true);

  // Form: DoE Signoff
  const [signoffCapaId, setSignoffCapaId] = React.useState("");
  const [certifyingOfficer, setCertifyingOfficer] = React.useState("Tariqul Islam (Lead ETP Engineer & Class 1 Operator)");
  const [doeRegistration, setDoeRegistration] = React.useState("DOE-REG-ETP-2026-00412");
  const [statutoryAgreed, setStatutoryAgreed] = React.useState(false);

  // Sync parameter limits when parameter changes in retest form
  const handleRetestParamChange = (param: string) => {
    setRetestParam(param);
    if (param.includes("COD")) {
      setRetestUnit("mg/L");
      setRetestLimit("200.0");
      setRetestValue("168.0");
      setRetestMethod("APHA 5220-B Closed Reflux Titrimetric");
    } else if (param.includes("TSS")) {
      setRetestUnit("mg/L");
      setRetestLimit("100.0");
      setRetestValue("58.0");
      setRetestMethod("APHA 2540-D Total Suspended Solids Dried at 105°C");
    } else if (param.includes("DO")) {
      setRetestUnit("mg/L");
      setRetestLimit("2.0");
      setRetestValue("2.45");
      setRetestMethod("APHA 4500-O G Optical Luminescence / Winkler Titration");
    } else if (param.includes("pH")) {
      setRetestUnit("pH");
      setRetestLimit("8.5");
      setRetestValue("7.40");
      setRetestMethod("APHA 4500-H+ Electrometric Method");
    } else if (param.includes("Sludge Blanket")) {
      setRetestUnit("m");
      setRetestLimit("1.20");
      setRetestValue("0.95");
      setRetestMethod("Ultrasonic Continuous Sensor + Core Sludge Sampler");
    }
  };

  // Open Retest Modal for a specific CAPA
  const handleOpenRetest = (capa: CapaAction) => {
    setSelectedCapa(capa);
    if (capa.title.includes("COD")) {
      handleRetestParamChange("COD (Effluent)");
    } else if (capa.title.includes("DO") || capa.title.includes("Blower")) {
      handleRetestParamChange("Dissolved Oxygen (DO)");
    } else if (capa.title.includes("Sludge") || capa.title.includes("Lamella")) {
      handleRetestParamChange("Sludge Blanket Level");
    } else {
      handleRetestParamChange("COD (Effluent)");
    }
    setRetestSamplingPoint(capa.stage);
    setReportingWindowValid(true);
    setMethodCompatible(true);
    setSampleTypeMatched(true);
    setMetadataComplete(true);
    setIsRetestModalOpen(true);
  };

  // Open Signoff Modal for specific CAPA
  const handleOpenSignoff = (capa?: CapaAction) => {
    if (capa) {
      setSignoffCapaId(capa.id);
    } else {
      const verifiedOne = capaActions.find((c) => c.resolutionState === "VERIFIED_IMPROVEMENT" && !c.doeVerified);
      setSignoffCapaId(verifiedOne?.id || capaActions[0]?.id || "");
    }
    setStatutoryAgreed(false);
    setIsSignoffModalOpen(true);
  };

  // Submit Create CAPA
  const handleCreateCapa = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      addToast({
        title: "Required Field Missing",
        description: "Please specify a mandate title for the work order.",
        type: "warning",
      });
      return;
    }

    const linkedInc = incidents.find((i) => i.id === newIncidentId);

    createCapaAction({
      title: newTitle.trim(),
      incidentId: newIncidentId,
      incidentRef: linkedInc?.incidentCode || "INC-2026-1189",
      stage: newStage,
      type: newType,
      priority: newPriority,
      status: "In_Progress",
      resolutionState: "RETEST_REQUIRED",
      owner: newOwner,
      deadline: newDeadline,
      notes: newNotes.trim() || "Work order generated via Resolution Control Room.",
      retestRequired: true,
      doeVerified: false,
    });

    setIsCreateModalOpen(false);
    setNewTitle("");
    setNewNotes("");
  };

  // Submit Retest Verification (Runs 8-point comparability check)
  const handleSubmitRetest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCapa) return;

    const valNum = parseFloat(retestValue);
    const limitNum = parseFloat(retestLimit);

    if (isNaN(valNum)) {
      addToast({
        title: "Invalid Measurement Value",
        description: "Please enter a valid numeric test result.",
        type: "warning",
      });
      return;
    }

    recordScientificRetest(selectedCapa.id, {
      parameter: retestParam,
      value: valNum,
      unit: retestUnit,
      thresholdLimit: limitNum,
      testedBy: retestTester,
      samplingPoint: retestSamplingPoint,
      method: retestMethod,
      sampleType: retestSampleType,
      provenance: retestProvenance,
      reportingWindowValid,
      methodCompatible,
      sampleTypeMatched,
      metadataComplete,
    });

    setIsRetestModalOpen(false);
    setSelectedCapa(null);
  };

  // Submit DoE Attestation Signoff
  const handleSubmitSignoff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!statutoryAgreed) {
      addToast({
        title: "Reviewer confirmation needed",
        description: "Please check the legal declaration box before signing off.",
        type: "warning",
      });
      return;
    }

    if (!signoffCapaId) {
      addToast({
        title: "Select CAPA Action",
        description: "Please select an action to sign off.",
        type: "warning",
      });
      return;
    }

    const targetCapa = capaActions.find((c) => c.id === signoffCapaId);
    if (!targetCapa || targetCapa.resolutionState !== "VERIFIED_IMPROVEMENT") {
      addToast({
        title: "Verification is incomplete",
        description: "The Scientific Gatekeeper strictly refuses closure unless retest confirms VERIFIED IMPROVEMENT.",
        type: "error",
      });
      return;
    }

    const success = signOffDoeAttestation(signoffCapaId, certifyingOfficer);
    if (success) {
      setIsSignoffModalOpen(false);
    }
  };

  // Filter CAPA Actions
  const filteredActions = React.useMemo(() => {
    return capaActions.filter((act) => {
      const currentResState = act.resolutionState || (act.doeVerified ? "VERIFIED_IMPROVEMENT" : act.retestResult?.compliant ? "VERIFIED_IMPROVEMENT" : "RETEST_REQUIRED");
      const matchesResolution = resolutionFilter === "ALL" || currentResState === resolutionFilter;
      const matchesType = typeFilter === "ALL" || act.type === typeFilter;
      const matchesSearch =
        act.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        act.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        act.owner.toLowerCase().includes(searchQuery.toLowerCase()) ||
        act.incidentRef.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesResolution && matchesType && matchesSearch;
    });
  }, [capaActions, resolutionFilter, typeFilter, searchQuery]);

  // Safe pagination
  const safePage = Math.min(capaPage, Math.max(1, Math.ceil(filteredActions.length / capaPageSize)));
  const paginatedActions = React.useMemo(() => {
    const start = (safePage - 1) * capaPageSize;
    return filteredActions.slice(start, start + capaPageSize);
  }, [filteredActions, safePage, capaPageSize]);

  // Resolution summary statistics
  const verifiedCount = capaActions.filter((a) => a.doeVerified || a.resolutionState === "VERIFIED_IMPROVEMENT").length;
  const pendingRetestCount = capaActions.filter((a) => (a.resolutionState || "RETEST_REQUIRED") === "RETEST_REQUIRED").length;
  const unverifiedSignoffCount = capaActions.filter((a) => a.resolutionState === "VERIFIED_IMPROVEMENT" && !a.doeVerified).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="workspace-page-heading">
        <div>
          <h1 className="text-base font-bold uppercase tracking-wide text-[var(--workspace-ink)] flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[var(--workspace-accent)]" />
            Actions & verification
          </h1>
          <p className="mt-1 text-sm text-[var(--workspace-muted)] font-sans">
            Connect each action to an owner, a comparable retest and a considered reviewer decision.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsEvidencePackOpen(true)}
            className="border border-[var(--workspace-accent)] text-[var(--workspace-ink)] bg-[var(--workspace-soft)] hover:bg-[var(--workspace-tint)]/30 text-sm h-8 font-semibold"
          >
            <FileText className="h-3.5 w-3.5 mr-1 text-[var(--workspace-accent)]" />
            Export evidence pack
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => handleOpenSignoff()}
            className="border-[var(--workspace-ink)] text-[var(--workspace-ink)] hover:bg-[var(--workspace-soft)] text-sm h-8"
          >
            <Award className="h-3.5 w-3.5 mr-1 text-[var(--workspace-accent)]" />
            Review sign-off example
          </Button>

          <Button variant="primary" size="sm" onClick={() => setIsCreateModalOpen(true)} className="text-sm h-8">
            <Plus className="h-3.5 w-3.5 mr-1" />
            New corrective action
          </Button>
        </div>
      </div>

      {/* KPI Cards: The Five Scientific States Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="rounded-xl border border-[#C5E6D6] bg-[var(--workspace-soft)]/70 p-3.5 shadow-2xs">
          <div className="flex items-center justify-between text-[var(--workspace-success)] text-[12px] font-mono font-bold uppercase">
            <span>Verified Improvement</span>
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <div className="text-xl font-bold font-mono text-[var(--workspace-text)] mt-1">{verifiedCount}</div>
          <div className="text-[12px] text-[var(--workspace-muted)] mt-0.5">Complies with baseline & statutory limits</div>
        </div>

        <div className="rounded-xl border border-[#BFDCED] bg-[#EFF6FA]/70 p-3.5 shadow-2xs">
          <div className="flex items-center justify-between text-[var(--workspace-info)] text-[12px] font-mono font-bold uppercase">
            <span>Retest Required</span>
            <Clock className="h-4 w-4" />
          </div>
          <div className="text-xl font-bold font-mono text-[var(--workspace-text)] mt-1">{pendingRetestCount}</div>
          <div className="text-[12px] text-[var(--workspace-muted)] mt-0.5">Physical action done; lab pending</div>
        </div>

        <div className="rounded-xl border border-[#F6E2B3] bg-[#FEF9EE]/70 p-3.5 shadow-2xs">
          <div className="flex items-center justify-between text-[var(--workspace-warning)] text-[12px] font-mono font-bold uppercase">
            <span>Ready for DoE Attest</span>
            <Award className="h-4 w-4" />
          </div>
          <div className="text-xl font-bold font-mono text-[var(--workspace-text)] mt-1">{unverifiedSignoffCount}</div>
          <div className="text-[12px] text-[var(--workspace-muted)] mt-0.5">Retest verified; awaiting final seal</div>
        </div>

        <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-3.5 shadow-2xs">
          <div className="flex items-center justify-between text-[var(--workspace-ink)] text-[12px] font-mono font-bold uppercase">
            <span>DoE Compliance Score</span>
            <FileCheck className="h-4 w-4 text-[var(--workspace-accent)]" />
          </div>
          <div className="text-xl font-bold font-mono text-[var(--workspace-ink)] mt-1">
            {plant.dischargeComplianceRate}%
          </div>
          <div className="text-[12px] text-[var(--workspace-muted)] mt-0.5">Bangladesh ECR 2023 Station 01</div>
        </div>
      </div>

      {/* Screen 04 Scientific Gatekeeper Protocol Banner */}
      <div className="rounded-xl border border-[var(--workspace-accent)] bg-[var(--workspace-canvas)] p-4 text-sm text-[var(--workspace-text)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-[var(--workspace-accent)]" />
            <span className="font-bold text-[var(--workspace-ink)] uppercase tracking-wide text-sm">
              A completed action still needs a verified outcome.
            </span>
            <span className="bg-[var(--workspace-soft)] text-[var(--workspace-success)] border border-[var(--workspace-success)] text-[12px] font-mono px-1.5 py-0.5 rounded">
              Zero Unverified Closures
            </span>
          </div>
          <p className="text-[var(--workspace-muted)] text-[12px] leading-relaxed">
            Incident closures are strictly blocked without an 8-point validated laboratory retest confirming <span className="font-semibold text-[var(--workspace-ink)]">VERIFIED_IMPROVEMENT</span>. Retests outside the HRT window or with unaccredited provenance are classified as <span className="font-semibold text-[var(--workspace-warning)]">INCONCLUSIVE</span>.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/investigation"
            className="text-sm font-semibold text-[var(--workspace-ink)] hover:underline flex items-center gap-1"
          >
            Investigation
          </Link>
          <span className="text-[var(--workspace-tint)]">|</span>
          <Link
            href="/data-studio?tab=evidence_gate"
            className="text-sm font-semibold text-[var(--workspace-ink)] hover:underline flex items-center gap-1"
          >
            Evidence checks
          </Link>
        </div>
      </div>

      {/* Filter and Search Bar with 5-State Selector */}
      <div className="space-y-3 bg-[var(--workspace-surface)] p-3.5 rounded-xl border border-[var(--workspace-border)] shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="h-3.5 w-3.5 text-[var(--workspace-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Search work order code, mandate, engineer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 text-sm h-8"
            />
          </div>

          <div className="flex items-center gap-2">
            <Select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="text-sm font-mono h-8 w-36 bg-[var(--workspace-canvas)]"
            >
              <option value="ALL">All Types</option>
              <option value="Corrective">Corrective</option>
              <option value="Preventive">Preventive</option>
            </Select>
          </div>
        </div>

        {/* Five Scientific Resolution State Pills */}
        <div className="flex items-center gap-1.5 pt-2 border-t border-[var(--workspace-border)] flex-wrap text-[12px] font-mono">
          <span className="text-[var(--workspace-muted)] text-[12px] uppercase font-semibold mr-1 flex items-center gap-1">
            <Filter className="h-3 w-3 text-[var(--workspace-muted)]" /> Resolution State:
          </span>
          {(
            [
              { label: "ALL", value: "ALL" },
              { label: "VERIFIED IMPROVEMENT", value: "VERIFIED_IMPROVEMENT" },
              { label: "UNRESOLVED DEVIATION", value: "UNRESOLVED_DEVIATION" },
              { label: "NO MATERIAL CHANGE", value: "NO_MATERIAL_CHANGE" },
              { label: "INCONCLUSIVE", value: "INCONCLUSIVE" },
              { label: "RETEST REQUIRED", value: "RETEST_REQUIRED" },
            ] as const
          ).map((item) => (
            <button
              key={item.value}
              onClick={() => setResolutionFilter(item.value as ScientificResolutionState | "ALL")}
              className={cn(
                "px-2.5 py-1 rounded text-[12px] transition-colors border",
                resolutionFilter === item.value
                  ? "bg-[var(--workspace-ink)] text-white font-bold border-[var(--workspace-ink)]"
                  : "bg-[var(--workspace-surface)] text-[var(--workspace-muted)] border-[var(--workspace-border)] hover:bg-[var(--workspace-canvas)]"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Retest Ledger Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wide text-[var(--workspace-ink)] flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-[var(--workspace-accent)]" />
            Traceable Work Orders & Retest Ledger
          </h3>
          <span className="text-[12px] text-[var(--workspace-muted)] font-mono">
            Showing {paginatedActions.length} of {filteredActions.length} Tracked Actions
          </span>
        </div>

        <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] overflow-x-auto shadow-xs">
          <Table className="min-w-[1080px]">
            <TableHeader>
              <TableRow>
                <TableHead className="w-[120px] whitespace-nowrap">CAPA Code</TableHead>
                <TableHead className="w-[90px] whitespace-nowrap">Type</TableHead>
                <TableHead className="min-w-[260px]">Mandate & Investigation Trace</TableHead>
                <TableHead className="w-[120px] whitespace-nowrap">Incident Ref</TableHead>
                <TableHead className="w-[160px] whitespace-nowrap">Resolution State</TableHead>
                <TableHead className="w-[140px] whitespace-nowrap">Responsible</TableHead>
                <TableHead className="w-[95px] whitespace-nowrap">Due Date</TableHead>
                <TableHead className="w-[120px] whitespace-nowrap">Latest Retest</TableHead>
                <TableHead className="text-right w-[130px] whitespace-nowrap">Gatekeeper Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredActions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="py-8 text-center text-[var(--workspace-muted)] text-sm">
                    No work orders match the selected filter criteria.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedActions.map((act) => {
                  const resState = act.resolutionState || (act.doeVerified ? "VERIFIED_IMPROVEMENT" : act.retestResult?.compliant ? "VERIFIED_IMPROVEMENT" : "RETEST_REQUIRED");
                  const isVerified = resState === "VERIFIED_IMPROVEMENT";
                  const isUnresolved = resState === "UNRESOLVED_DEVIATION";
                  const isInconclusive = resState === "INCONCLUSIVE";
                  const isNoChange = resState === "NO_MATERIAL_CHANGE";
                  const isRetestReq = resState === "RETEST_REQUIRED";

                  return (
                    <TableRow
                      key={act.id}
                      className="hover:bg-[var(--workspace-canvas)] cursor-pointer transition-colors"
                      onClick={() => setInspectCapa(act)}
                    >
                      <TableCell className="font-mono text-[var(--workspace-ink)] font-bold whitespace-nowrap">
                        {act.code}
                      </TableCell>

                      <TableCell className="whitespace-nowrap">
                        <span
                          className={cn(
                            "inline-block px-1.5 py-0.5 rounded text-[12px] font-mono font-medium uppercase",
                            act.type === "Corrective"
                              ? "bg-[#FEF9EE] text-[var(--workspace-warning)] border border-[#F6E2B3]"
                              : "bg-[var(--workspace-soft)] text-[var(--workspace-ink)] border border-[var(--workspace-tint)]"
                          )}
                        >
                          {act.type}
                        </span>
                      </TableCell>

                      <TableCell className="max-w-[300px]">
                        <div
                          title={act.title}
                          className="font-semibold text-sm text-[var(--workspace-text)] leading-tight truncate"
                        >
                          {act.title}
                        </div>
                        <div className="flex items-center gap-2 text-[12px] font-mono text-[var(--workspace-muted)] mt-0.5 truncate">
                          <span title={`Target Unit: ${act.stage}`}>Unit: {act.stage}</span>
                          {act.hypothesisId && (
                            <>
                              <span>•</span>
                              <span className="text-[var(--workspace-ink)] font-bold flex items-center gap-0.5">
                                <GitBranch className="h-2.5 w-2.5 text-[var(--workspace-accent)]" /> {act.hypothesisId.toUpperCase()}
                              </span>
                            </>
                          )}
                        </div>
                      </TableCell>

                      <TableCell className="whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedIncidentId(act.incidentId || "inc-01");
                          }}
                          className="font-mono text-sm text-[var(--workspace-ink)] hover:underline hover:text-[var(--workspace-accent)] flex items-center gap-1"
                        >
                          {act.incidentRef}
                          <ExternalLink className="h-2.5 w-2.5 opacity-60" />
                        </button>
                      </TableCell>

                      {/* Five-State Scientific Resolution Indicator */}
                      <TableCell className="whitespace-nowrap">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[12px] font-mono uppercase font-bold",
                            isVerified && "bg-[var(--workspace-soft)] text-[var(--workspace-success)] border border-[#C5E6D6]",
                            isUnresolved && "bg-[#FDF2F2] text-[var(--workspace-danger)] border border-[#F8D7D7]",
                            isInconclusive && "bg-[#FEF9EE] text-[var(--workspace-warning)] border border-[#F6E2B3]",
                            isNoChange && "bg-[var(--workspace-canvas)] text-[var(--workspace-muted)] border border-[var(--workspace-border)]",
                            isRetestReq && "bg-[#EFF6FA] text-[var(--workspace-info)] border border-[#BFDCED]"
                          )}
                        >
                          {isVerified && <CheckCircle2 className="h-3 w-3" />}
                          {isUnresolved && <XCircle className="h-3 w-3" />}
                          {isInconclusive && <HelpCircle className="h-3 w-3" />}
                          {isNoChange && <AlertTriangle className="h-3 w-3" />}
                          {isRetestReq && <Clock className="h-3 w-3" />}
                          {resState.replace(/_/g, " ")}
                        </span>
                      </TableCell>

                      <TableCell className="text-sm text-[var(--workspace-text)] font-medium max-w-[140px] truncate whitespace-nowrap" title={act.owner}>
                        {act.owner}
                      </TableCell>

                      <TableCell className="font-mono text-sm text-[var(--workspace-muted)] whitespace-nowrap">{act.deadline}</TableCell>

                      <TableCell className="whitespace-nowrap">
                        {act.retestResult ? (
                          <span
                            className={cn(
                              "text-[12px] font-mono font-medium px-1.5 py-0.5 rounded border inline-flex items-center gap-1",
                              act.retestResult.compliant
                                ? "bg-[var(--workspace-soft)] text-[var(--workspace-success)] border-[#C5E6D6]"
                                : "bg-[#FDF2F2] text-[var(--workspace-danger)] border-[#F8D7D7]"
                            )}
                          >
                            <FlaskConical className="h-3 w-3" />
                            {act.retestResult.value} {act.retestResult.unit}
                          </span>
                        ) : (
                          <span className="text-[12px] font-mono text-[var(--workspace-muted)] italic">
                            Retest Pending
                          </span>
                        )}
                      </TableCell>

                      {/* Scientific Gatekeeper Action Column */}
                      <TableCell className="text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        {act.doeVerified ? (
                          <span className="inline-flex items-center gap-1 text-[12px] text-[var(--workspace-success)] font-mono font-bold bg-[var(--workspace-soft)] px-2 py-1 rounded border border-[#C5E6D6]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Demo sign-off recorded
                          </span>
                        ) : isVerified ? (
                          <Button
                            variant="primary"
                            size="sm"
                            className="h-7 text-[12px] font-mono px-2"
                            onClick={() => handleOpenSignoff(act)}
                          >
                            <Award className="h-3 w-3 mr-1" />
                            Sign Off
                          </Button>
                        ) : (
                          <Button
                            variant="secondary"
                            size="sm"
                            className="h-7 text-[12px] font-mono px-2 hover:bg-[var(--workspace-ink)] hover:text-white transition-colors"
                            onClick={() => handleOpenRetest(act)}
                          >
                            <FlaskConical className="h-3 w-3 mr-1" />
                            Retest Gate
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination Controls */}
        <div className="pt-2">
          <Pagination
            currentPage={safePage}
            totalItems={filteredActions.length}
            pageSize={capaPageSize}
            onPageChange={setCapaPage}
            onPageSizeChange={(newSize) => {
              setCapaPageSize(newSize);
              setCapaPage(1);
            }}
            pageSizeOptions={[6, 12, 24]}
          />
        </div>
      </div>

      {/* Modal 1: Create Work Order */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create CAPA Work Order"
        description="Issue an operational remediation work order with statutory accountability."
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button variant="secondary" size="sm" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleCreateCapa}>
              Dispatch Work Order
            </Button>
          </div>
        }
      >
        <form onSubmit={handleCreateCapa} className="space-y-3.5 text-sm">
          <div>
            <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
              Mandate / Action Title <span className="text-[var(--workspace-danger)]">*</span>
            </label>
            <Input
              placeholder="e.g. Clean and recalibrate optical DO probe membrane in Aeration Basin #02"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                Linked Incident Record
              </label>
              <Select
                value={newIncidentId}
                onChange={(e) => setNewIncidentId(e.target.value)}
              >
                {incidents.map((inc) => (
                  <option key={inc.id} value={inc.id}>
                    {inc.incidentCode} — {inc.title.slice(0, 32)}...
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                Target Treatment Stage
              </label>
              <Select
                value={newStage}
                onChange={(e) => setNewStage(e.target.value)}
              >
                <option value="Screening & Equalization Tank">Screening & Equalization</option>
                <option value="Primary Lamella Clarifier">Primary Lamella Clarifier</option>
                <option value="Aeration Basins (Activated Sludge)">Aeration Basins (Biological)</option>
                <option value="Secondary Clarifiers">Secondary Clarifiers</option>
                <option value="Sludge Dewatering (Decanter)">Sludge Dewatering</option>
                <option value="Discharge Outfall Monitoring">Discharge Outfall</option>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                Remediation Type
              </label>
              <Select
                value={newType}
                onChange={(e) => setNewType(e.target.value as "Corrective" | "Preventive")}
              >
                <option value="Corrective">Corrective (Fix Breach)</option>
                <option value="Preventive">Preventive (Mitigate Risk)</option>
              </Select>
            </div>

            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                Priority Tier
              </label>
              <Select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as CapaAction["priority"])}
              >
                <option value="P1 - Critical">P1 - Critical (Immediate)</option>
                <option value="P2 - High">P2 - High (Within 24 Hours)</option>
                <option value="P3 - Normal">P3 - Normal (Scheduled Audit)</option>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                Responsible Engineer
              </label>
              <Select
                value={newOwner}
                onChange={(e) => setNewOwner(e.target.value)}
              >
                <option value="Tariqul Islam (Lead Chemist)">Tariqul Islam (Lead Chemist)</option>
                <option value="M. Rahman (Mechanical Tech)">M. Rahman (Mechanical Tech)</option>
                <option value="Shahana Akter (Lab QC)">Shahana Akter (Lab QC)</option>
                <option value="Kazi Rafiq (Shift Supervisor)">Kazi Rafiq (Shift Supervisor)</option>
              </Select>
            </div>

            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                Target Due Date
              </label>
              <Input
                type="date"
                value={newDeadline}
                onChange={(e) => setNewDeadline(e.target.value)}
                required
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* Modal 2: Retest Verification with 8-Point Scientific Comparability Engine */}
      {selectedCapa && (
        <Modal
          isOpen={isRetestModalOpen}
          onClose={() => setIsRetestModalOpen(false)}
          title={`Retest Verification Gate: ${selectedCapa.code}`}
          description="Evaluate statutory effluent compliance using the 8-point scientific comparability engine."
          size="lg"
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <Button variant="secondary" size="sm" onClick={() => setIsRetestModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleSubmitRetest}>
                Record Retest in Scientific Ledger
              </Button>
            </div>
          }
        >
          <form onSubmit={handleSubmitRetest} className="space-y-4 text-sm">
            <div className="rounded-lg bg-[var(--workspace-soft)] p-3 border border-[var(--workspace-tint)]">
              <div className="font-bold text-[var(--workspace-ink)] text-sm">Target Mandate: {selectedCapa.title}</div>
              <div className="text-[12px] text-[var(--workspace-muted)] font-sans mt-0.5">
                Incident: {selectedCapa.incidentRef} • Assigned: {selectedCapa.owner}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                  Parameter Being Retested
                </label>
                <Select
                  value={retestParam}
                  onChange={(e) => handleRetestParamChange(e.target.value)}
                >
                  <option value="COD (Effluent)">Chemical Oxygen Demand (COD)</option>
                  <option value="TSS (Effluent)">Total Suspended Solids (TSS)</option>
                  <option value="Dissolved Oxygen (DO)">Dissolved Oxygen (DO)</option>
                  <option value="pH (Effluent)">Effluent pH</option>
                  <option value="Sludge Blanket Level">Sludge Blanket Level</option>
                </Select>
              </div>

              <div>
                <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                  Sampling Point Stream
                </label>
                <Input
                  value={retestSamplingPoint}
                  onChange={(e) => setRetestSamplingPoint(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                  Measured Lab Result <span className="text-[var(--workspace-danger)]">*</span>
                </label>
                <Input
                  type="number"
                  step="0.01"
                  value={retestValue}
                  onChange={(e) => setRetestValue(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">Unit</label>
                <Input value={retestUnit} disabled className="bg-[var(--workspace-canvas)] font-mono" />
              </div>

              <div>
                <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                  Statutory Limit (ECR 2023)
                </label>
                <Input value={retestLimit} disabled className="bg-[var(--workspace-canvas)] font-mono" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                  Accredited Test Method
                </label>
                <Input
                  value={retestMethod}
                  onChange={(e) => setRetestMethod(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                  Provenance Source Stamp
                </label>
                <Select
                  value={retestProvenance}
                  onChange={(e) => setRetestProvenance(e.target.value as EvidenceProvenance)}
                >
                  <option value="VERIFIED_BENCH">VERIFIED_BENCH (Accredited Wet-Lab)</option>
                  <option value="TELEMETRY_LOG">TELEMETRY_LOG (Modbus Field Sensor)</option>
                  <option value="UNVERIFIED_LOGBOOK">UNVERIFIED_LOGBOOK (Triggers Inconclusive)</option>
                </Select>
              </div>
            </div>

            {/* 8-Point Scientific Comparability Engine Simulator Controls */}
            <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-canvas)] p-3 space-y-2">
              <span className="text-[12px] uppercase font-mono font-bold text-[var(--workspace-ink)] block">
                Scientific Comparability Pre-Validation:
              </span>
              <div className="grid grid-cols-2 gap-2 text-[12px] font-sans">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={reportingWindowValid}
                    onChange={(e) => setReportingWindowValid(e.target.checked)}
                    className="accent-[var(--workspace-accent)]"
                  />
                  <span>Reporting Window Valid (Hydraulic Retention)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={methodCompatible}
                    onChange={(e) => setMethodCompatible(e.target.checked)}
                    className="accent-[var(--workspace-accent)]"
                  />
                  <span>Method Compatible with Standard (APHA/ISO)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sampleTypeMatched}
                    onChange={(e) => setSampleTypeMatched(e.target.checked)}
                    className="accent-[var(--workspace-accent)]"
                  />
                  <span>Sample Type Appropriate (Composite vs Grab)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={metadataComplete}
                    onChange={(e) => setMetadataComplete(e.target.checked)}
                    className="accent-[var(--workspace-accent)]"
                  />
                  <span>Complete Metadata & Certifying Stamp</span>
                </label>
              </div>
            </div>

            {/* Live Scientific Outcome Preview */}
            {(() => {
              const val = parseFloat(retestValue);
              const limit = parseFloat(retestLimit);
              const isComp = reportingWindowValid && methodCompatible && sampleTypeMatched && metadataComplete && retestProvenance !== "UNVERIFIED_LOGBOOK";

              let predictedState: ScientificResolutionState = "RETEST_REQUIRED";
              if (!isComp) predictedState = "INCONCLUSIVE";
              else if (val > limit) predictedState = "UNRESOLVED_DEVIATION";
              else predictedState = "VERIFIED_IMPROVEMENT";

              return (
                <div
                  className={cn(
                    "rounded-xl border p-3 flex items-center justify-between text-sm",
                    predictedState === "VERIFIED_IMPROVEMENT" && "border-[#C5E6D6] bg-[var(--workspace-soft)]",
                    predictedState === "UNRESOLVED_DEVIATION" && "border-[#F8D7D7] bg-[#FDF2F2]",
                    predictedState === "INCONCLUSIVE" && "border-[#F6E2B3] bg-[#FEF9EE]"
                  )}
                >
                  <div>
                    <div className="font-bold text-sm text-[var(--workspace-text)]">
                      Predicted Resolution State: {predictedState.replace(/_/g, " ")}
                    </div>
                    <div className="text-[12px] text-[var(--workspace-muted)] mt-0.5">
                      {predictedState === "VERIFIED_IMPROVEMENT"
                        ? "Retest clears comparability gate and meets statutory limits. Ready for DoE attestation."
                        : predictedState === "INCONCLUSIVE"
                        ? "Sampling conditions or metadata are incomparable. Incident closure will remain blocked."
                        : "Effluent still breaches statutory bound. Work order must remain in active remediation."}
                    </div>
                  </div>
                  <span className="font-mono font-bold text-sm uppercase px-2 py-1 rounded bg-white border">
                    {predictedState}
                  </span>
                </div>
              );
            })()}

            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                Certifying Analyst / Chemist <span className="text-[var(--workspace-danger)]">*</span>
              </label>
              <Input
                value={retestTester}
                onChange={(e) => setRetestTester(e.target.value)}
                required
              />
            </div>
          </form>
        </Modal>
      )}

      {/* Modal 3: DoE Attestation Sign-Off (With Scientific Gatekeeper) */}
      <Modal
        isOpen={isSignoffModalOpen}
        onClose={() => setIsSignoffModalOpen(false)}
        title="Department of Environment (DoE) Incident Sign-Off"
        description="Formal statutory sealing of incident remediation under Bangladesh Environment Conservation Rules (ECR) 2023 Schedule 12."
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button variant="secondary" size="sm" onClick={() => setIsSignoffModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={
                !statutoryAgreed ||
                (() => {
                  const target = capaActions.find((c) => c.id === signoffCapaId);
                  return !target || target.resolutionState !== "VERIFIED_IMPROVEMENT";
                })()
              }
              onClick={handleSubmitSignoff}
            >
              Seal Attestation & Close Incident
            </Button>
          </div>
        }
      >
        <form onSubmit={handleSubmitSignoff} className="space-y-3.5 text-sm">
          <div>
            <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
              Select Verified Work Order to Seal
            </label>
            <Select
              value={signoffCapaId}
              onChange={(e) => setSignoffCapaId(e.target.value)}
            >
              {capaActions.map((act) => (
                <option key={act.id} value={act.id}>
                  {act.code}: {act.title.slice(0, 36)}... ({act.resolutionState || "RETEST_REQUIRED"})
                </option>
              ))}
            </Select>
          </div>

          {/* Scientific Closure Gatekeeper Inspection Banner */}
          {(() => {
            const target = capaActions.find((c) => c.id === signoffCapaId);
            const isVerified = target?.resolutionState === "VERIFIED_IMPROVEMENT";

            if (!isVerified) {
              return (
                <div className="rounded-xl border border-[#F8D7D7] bg-[#FDF2F2] p-3 text-sm text-[var(--workspace-danger)] flex items-start gap-2.5">
                  <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">Closure Blocked by Scientific Gatekeeper</div>
                    <div className="text-[12px] mt-0.5 opacity-90 leading-relaxed">
                      This work order is in state <strong>{target?.resolutionState || "RETEST_REQUIRED"}</strong>. Statutory closure is prohibited until an accredited laboratory retest confirms <strong>VERIFIED_IMPROVEMENT</strong>.
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div className="rounded-xl border border-[#C5E6D6] bg-[var(--workspace-soft)] p-3 text-sm text-[var(--workspace-success)] flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">Scientific Gatekeeper Cleared</div>
                  <div className="text-[12px] mt-0.5 opacity-90 leading-relaxed">
                    Retest confirmed compliant ({target?.retestResult?.value} {target?.retestResult?.unit}) with full 8-point comparability validation. Ready for legal sealing.
                  </div>
                </div>
              </div>
            );
          })()}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                Certifying ETP Officer
              </label>
              <Input
                value={certifyingOfficer}
                onChange={(e) => setCertifyingOfficer(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                DoE Inspector Registration #
              </label>
              <Input
                value={doeRegistration}
                onChange={(e) => setDoeRegistration(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
              Reviewer confirmation
            </label>
            <div className="rounded-lg bg-[var(--workspace-canvas)] p-3 border border-[var(--workspace-border)] text-[12px] text-[var(--workspace-muted)] font-sans leading-relaxed">
              I hereby certify under penalty of administrative sanctions that all corrective actions specified above have been inspected and verified against the effluent discharge standards set forth in Bangladesh Environment Conservation Rules (ECR) 2023 Schedule 12.
            </div>
          </div>

          <label className="flex items-start gap-2.5 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={statutoryAgreed}
              onChange={(e) => setStatutoryAgreed(e.target.checked)}
              className="mt-0.5 accent-[var(--workspace-accent)]"
            />
            <span className="text-[12px] text-[var(--workspace-text)]">
              I confirm that all remedial work and laboratory retest evidence have been inspected and meet statutory limits.
            </span>
          </label>
        </form>
      </Modal>

      {/* Inspect Dossier Drawer */}
      {inspectCapa && (
        <Drawer
          isOpen={!!inspectCapa}
          onClose={() => setInspectCapa(null)}
          title={`CAPA Dossier: ${inspectCapa.code}`}
          subtitle={inspectCapa.title}
          badge={{
            label: (inspectCapa.resolutionState || inspectCapa.status).replace(/_/g, " "),
            variant:
              inspectCapa.resolutionState === "VERIFIED_IMPROVEMENT" || inspectCapa.status === "Completed"
                ? "success"
                : inspectCapa.resolutionState === "UNRESOLVED_DEVIATION"
                ? "neutral"
                : "warning",
          }}
          size="lg"
          footer={
            <div className="flex items-center justify-between w-full">
              {!inspectCapa.doeVerified && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    handleOpenRetest(inspectCapa);
                    setInspectCapa(null);
                  }}
                >
                  <FlaskConical className="h-3.5 w-3.5 mr-1" />
                  Perform Retest
                </Button>
              )}
              <div className="flex items-center gap-2">
                {!inspectCapa.doeVerified && inspectCapa.resolutionState === "VERIFIED_IMPROVEMENT" && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      handleOpenSignoff(inspectCapa);
                      setInspectCapa(null);
                    }}
                  >
                    <Award className="h-3.5 w-3.5 mr-1" />
                    Sign Off
                  </Button>
                )}
                <Button variant="secondary" size="sm" onClick={() => setInspectCapa(null)}>
                  Close
                </Button>
              </div>
            </div>
          }
        >
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-canvas)] p-3 shadow-2xs">
                <span className="text-[12px] uppercase font-mono text-[var(--workspace-muted)] block">Scientific Resolution State</span>
                <span className="font-bold text-[var(--workspace-ink)] text-sm mt-0.5 block font-mono">
                  {(inspectCapa.resolutionState || "RETEST_REQUIRED").replace(/_/g, " ")}
                </span>
              </div>

              <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-canvas)] p-3 shadow-2xs">
                <span className="text-[12px] uppercase font-mono text-[var(--workspace-muted)] block">Target Stage</span>
                <span className="font-bold text-[var(--workspace-text)] text-sm mt-0.5 block truncate">
                  {inspectCapa.stage}
                </span>
              </div>
            </div>

            {/* Investigation Traceability Card */}
            {inspectCapa.hypothesisId && (
              <div className="rounded-xl border border-[var(--workspace-tint)] bg-[var(--workspace-soft)] p-3.5 flex items-center justify-between text-sm">
                <div>
                  <span className="text-[12px] font-mono font-bold uppercase text-[var(--workspace-ink)] block">
                    Linked Investigation Origin
                  </span>
                  <div className="font-bold text-[var(--workspace-text)] mt-0.5">
                    Hypothesis {inspectCapa.hypothesisId.toUpperCase()} • Incident {inspectCapa.incidentRef}
                  </div>
                </div>
                <Link href="/investigation">
                  <Button variant="outline" size="sm" className="text-sm h-7 bg-white">
                    Inspect Reasoning Graph <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                </Link>
              </div>
            )}

            {/* 8-Point Scientific Comparability Breakdown */}
            {inspectCapa.comparabilityCheck && (
              <div className="space-y-2">
                <h5 className="text-[12px] font-bold uppercase tracking-wide text-[var(--workspace-ink)] flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-[var(--workspace-accent)]" />
                  8-Point Scientific Comparability Audit
                </h5>

                <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-3 space-y-2">
                  <div className="grid grid-cols-2 gap-2 text-[12px] font-mono">
                    <div className="flex items-center gap-1.5">
                      {inspectCapa.comparabilityCheck.parameterValid ? <CheckCircle2 className="h-3.5 w-3.5 text-[var(--workspace-success)]" /> : <XCircle className="h-3.5 w-3.5 text-[var(--workspace-danger)]" />}
                      <span>Parameter Identity</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {inspectCapa.comparabilityCheck.unitCompatible ? <CheckCircle2 className="h-3.5 w-3.5 text-[var(--workspace-success)]" /> : <XCircle className="h-3.5 w-3.5 text-[var(--workspace-danger)]" />}
                      <span>Unit Compatibility</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {inspectCapa.comparabilityCheck.samplingPointMatched ? <CheckCircle2 className="h-3.5 w-3.5 text-[var(--workspace-success)]" /> : <XCircle className="h-3.5 w-3.5 text-[var(--workspace-danger)]" />}
                      <span>Sampling Stream Matched</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {inspectCapa.comparabilityCheck.reportingWindowValid ? <CheckCircle2 className="h-3.5 w-3.5 text-[var(--workspace-success)]" /> : <XCircle className="h-3.5 w-3.5 text-[var(--workspace-danger)]" />}
                      <span>Retention Window Valid</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {inspectCapa.comparabilityCheck.methodCompatible ? <CheckCircle2 className="h-3.5 w-3.5 text-[var(--workspace-success)]" /> : <XCircle className="h-3.5 w-3.5 text-[var(--workspace-danger)]" />}
                      <span>Standard Method Match</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {inspectCapa.comparabilityCheck.sampleTypeMatched ? <CheckCircle2 className="h-3.5 w-3.5 text-[var(--workspace-success)]" /> : <XCircle className="h-3.5 w-3.5 text-[var(--workspace-danger)]" />}
                      <span>Sample Type Appropriate</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {inspectCapa.comparabilityCheck.metadataComplete ? <CheckCircle2 className="h-3.5 w-3.5 text-[var(--workspace-success)]" /> : <XCircle className="h-3.5 w-3.5 text-[var(--workspace-danger)]" />}
                      <span>Metadata & Stamp Complete</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {inspectCapa.comparabilityCheck.provenanceTraceable ? <CheckCircle2 className="h-3.5 w-3.5 text-[var(--workspace-success)]" /> : <XCircle className="h-3.5 w-3.5 text-[var(--workspace-danger)]" />}
                      <span>Traceable Provenance</span>
                    </div>
                  </div>

                  {inspectCapa.comparabilityCheck.reasons.length > 0 && (
                    <div className="pt-2 border-t border-[var(--workspace-border)] text-[12px] text-[var(--workspace-muted)] font-sans">
                      {inspectCapa.comparabilityCheck.reasons.map((r, i) => (
                        <div key={i}>• {r}</div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Retest Result Card */}
            {inspectCapa.retestResult && (
              <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-4 shadow-2xs space-y-2">
                <span className="text-[12px] uppercase font-mono text-[var(--workspace-muted)] font-bold block">
                  Laboratory Retest Verification Record
                </span>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-bold text-[var(--workspace-ink)]">
                    {inspectCapa.retestResult.parameter}
                  </span>
                  <span className="text-base font-mono font-bold text-[var(--workspace-success)]">
                    {inspectCapa.retestResult.value} {inspectCapa.retestResult.unit}
                  </span>
                </div>
                <div className="text-[12px] text-[var(--workspace-muted)] font-sans">
                  Method: {inspectCapa.retestResult.method || "APHA Standard Method"} • Sample: {inspectCapa.retestResult.sampleType || "Composite"}
                </div>
                <div className="text-[12px] text-[var(--workspace-muted)] font-mono pt-2 border-t border-[var(--workspace-border)] flex justify-between">
                  <span>Tested: {inspectCapa.retestResult.testedAt}</span>
                  <span>Analyst: {inspectCapa.retestResult.testedBy}</span>
                </div>
              </div>
            )}
          </div>
        </Drawer>
      )}

      {/* GIZ-Style Self-Monitoring Evidence Pack Modal */}
      <GizEvidencePackModal
        isOpen={isEvidencePackOpen}
        onClose={() => setIsEvidencePackOpen(false)}
      />
    </div>
  );
}
