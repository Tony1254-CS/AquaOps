"use client";

import * as React from "react";
import {
  CheckCircle2,
  ShieldCheck,
  Award,
  Plus,
  Search,
  Filter,
  FlaskConical,
  AlertTriangle,
  ExternalLink,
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
import { useAppStore } from "@/lib/store/app-store";
import { CapaAction } from "@/types";
import { cn } from "@/lib/utils";

export default function ResolutionPage() {
  const {
    capaActions,
    incidents,
    plant,
    createCapaAction,
    recordRetest,
    signOffDoeAttestation,
    setSelectedIncidentId,
    addToast,
  } = useAppStore();

  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>("ALL");
  const [typeFilter, setTypeFilter] = React.useState<string>("ALL");

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
  const [isRetestModalOpen, setIsRetestModalOpen] = React.useState(false);
  const [isSignoffModalOpen, setIsSignoffModalOpen] = React.useState(false);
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

  // Form: Retest Verification
  const [retestParam, setRetestParam] = React.useState("COD (Effluent)");
  const [retestValue, setRetestValue] = React.useState("168.0");
  const [retestUnit, setRetestUnit] = React.useState("mg/L");
  const [retestLimit, setRetestLimit] = React.useState("200.0");
  const [retestTester, setRetestTester] = React.useState("Tariqul Islam (Lead Chemist)");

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
    } else if (param.includes("TSS")) {
      setRetestUnit("mg/L");
      setRetestLimit("100.0");
      setRetestValue("58.0");
    } else if (param.includes("DO")) {
      setRetestUnit("mg/L");
      setRetestLimit("2.0");
      setRetestValue("2.45");
    } else if (param.includes("pH")) {
      setRetestUnit("pH");
      setRetestLimit("8.5");
      setRetestValue("7.4");
    } else if (param.includes("Sludge")) {
      setRetestUnit("m");
      setRetestLimit("1.2");
      setRetestValue("0.95");
    }
  };

  // Open Retest Modal for specific CAPA
  const handleOpenRetest = (capa: CapaAction) => {
    setSelectedCapa(capa);
    if (capa.stage.includes("Aeration")) {
      handleRetestParamChange("Biological DO (Aeration)");
    } else if (capa.stage.includes("Lamella") || capa.stage.includes("Clarifier")) {
      handleRetestParamChange("Sludge Blanket Height");
    } else {
      handleRetestParamChange("COD (Effluent)");
    }
    setIsRetestModalOpen(true);
  };

  // Open Signoff Modal for specific CAPA
  const handleOpenSignoff = (capa?: CapaAction) => {
    if (capa) {
      setSignoffCapaId(capa.id);
    } else {
      const pendingOne = capaActions.find((c) => c.status === "Pending_Signoff" || !c.doeVerified);
      setSignoffCapaId(pendingOne?.id || capaActions[0]?.id || "");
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

  // Submit Retest Verification
  const handleSubmitRetest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCapa) return;

    const valNum = parseFloat(retestValue);
    const limitNum = parseFloat(retestLimit);

    if (isNaN(valNum)) {
      addToast({
        title: "Invalid Value",
        description: "Please enter a valid numeric test result.",
        type: "warning",
      });
      return;
    }

    recordRetest(selectedCapa.id, {
      parameter: retestParam,
      value: valNum,
      unit: retestUnit,
      thresholdLimit: limitNum,
      testedBy: retestTester,
    });

    setIsRetestModalOpen(false);
    setSelectedCapa(null);
  };

  // Submit DoE Attestation Signoff
  const handleSubmitSignoff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!statutoryAgreed) {
      addToast({
        title: "Statutory Agreement Required",
        description: "Please accept the regulatory declaration statement before signing off.",
        type: "warning",
      });
      return;
    }

    if (!signoffCapaId) {
      addToast({
        title: "Select CAPA Action",
        description: "Please choose a CAPA work order to attest.",
        type: "warning",
      });
      return;
    }

    signOffDoeAttestation(signoffCapaId, certifyingOfficer);
    setIsSignoffModalOpen(false);
  };

  // Filter actions
  const filteredActions = capaActions.filter((act) => {
    const matchesSearch =
      act.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      act.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      act.owner.toLowerCase().includes(searchQuery.toLowerCase()) ||
      act.incidentRef.toLowerCase().includes(searchQuery.toLowerCase()) ||
      act.stage.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || act.status === statusFilter;
    const matchesType = typeFilter === "ALL" || act.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const safeCapaPage = Math.min(capaPage, Math.max(1, Math.ceil(filteredActions.length / capaPageSize)));

  const paginatedActions = React.useMemo(() => {
    const start = (safeCapaPage - 1) * capaPageSize;
    return filteredActions.slice(start, start + capaPageSize);
  }, [filteredActions, safeCapaPage, capaPageSize]);

  const verifiedCount = capaActions.filter((a) => a.doeVerified).length;
  const pendingSignoffCount = capaActions.filter((a) => a.status === "Pending_Signoff").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E1EAE6] pb-4">
        <div>
          <h1 className="text-base font-bold uppercase tracking-wide text-[#174F49] flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-[#27845F]" />
            Resolution & CAPA Compliance Center
          </h1>
          <p className="mt-1 text-xs text-[#71847E] font-sans">
            Corrective & Preventive Action (CAPA) tracking, regulatory verification, and Bangladesh Department of Environment attestations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setIsCreateModalOpen(true)}>
            <Plus className="h-3.5 w-3.5 mr-1" />
            Create Work Order
          </Button>

          <Button variant="primary" size="sm" onClick={() => handleOpenSignoff()}>
            <Award className="h-3.5 w-3.5 mr-1" />
            Sign Off DoE Attestation
          </Button>
        </div>
      </div>

      {/* Regulatory Attestation Header Card */}
      <div className="rounded-xl border border-[#C5E6D6] bg-[#EDF7F2] p-5 shadow-xs select-none">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFFFFF] border border-[#C5E6D6] text-[#27845F] shadow-2xs">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#174F49] uppercase tracking-wide flex items-center gap-2">
                Bangladesh Department of Environment (DoE) Verification Ledger
              </h3>
              <p className="text-xs text-[#71847E] font-sans mt-0.5">
                Facility ID: ETP-BD-GAZ-002 • ECR 2023 Schedule 12 Standard Adherence:{" "}
                <span className="text-[#27845F] font-bold font-mono">
                  {plant.dischargeComplianceRate || 94.6}% Compliant
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono">
            <div className="rounded-lg bg-[#FFFFFF] px-3.5 py-2 border border-[#C5E6D6] shadow-2xs">
              <span className="text-[10px] text-[#71847E] uppercase block">Audit Standing</span>
              <span className="text-[#27845F] font-bold">Good Standing</span>
            </div>
            <div className="rounded-lg bg-[#FFFFFF] px-3.5 py-2 border border-[#C5E6D6] shadow-2xs">
              <span className="text-[10px] text-[#71847E] uppercase block">Pending DoE Sign-Off</span>
              <span className="text-[#D69A36] font-bold">{pendingSignoffCount} Actions</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FFFFFF] p-3 rounded-xl border border-[#E1EAE6] shadow-xs">
        <div className="relative w-full sm:w-72">
          <Search className="h-3.5 w-3.5 text-[#71847E] absolute left-2.5 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Search CAPA code, mandate, incident..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 text-xs h-8"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status Tabs */}
          <div className="flex items-center gap-1 border border-[#E1EAE6] rounded-lg p-0.5 bg-[#F6F9F8] text-[11px] font-mono">
            <Filter className="h-3 w-3 text-[#71847E] ml-1.5 mr-0.5" />
            {(
              [
                { label: "ALL", value: "ALL" },
                { label: "IN PROGRESS", value: "In_Progress" },
                { label: "PENDING SIGNOFF", value: "Pending_Signoff" },
                { label: "COMPLETED", value: "Completed" },
              ] as const
            ).map((item) => (
              <button
                key={item.value}
                onClick={() => setStatusFilter(item.value)}
                className={cn(
                  "px-2.5 py-1 rounded text-[10px] transition-colors",
                  statusFilter === item.value
                    ? "bg-[#FFFFFF] text-[#174F49] font-bold shadow-2xs"
                    : "text-[#71847E] hover:text-[#263B38]"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Type Filter */}
          <div className="w-32">
            <Select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="text-xs h-8 py-1"
            >
              <option value="ALL">All Types</option>
              <option value="Corrective">Corrective</option>
              <option value="Preventive">Preventive</option>
            </Select>
          </div>
        </div>
      </div>

      {/* CAPA Action Plan Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wide text-[#174F49]">
            Corrective & Preventive Action Plan (CAPA)
          </h3>
          <span className="text-[10px] text-[#71847E] font-mono">
            {verifiedCount} of {capaActions.length} Actions Formally Verified & Sealed
          </span>
        </div>

        <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] overflow-x-auto shadow-xs">
          <Table className="min-w-[960px]">
            <TableHeader>
              <TableRow>
                <TableHead className="w-[120px] whitespace-nowrap">CAPA ID</TableHead>
                <TableHead className="w-[90px] whitespace-nowrap">Type</TableHead>
                <TableHead className="min-w-[240px]">Corrective / Preventive Mandate</TableHead>
                <TableHead className="w-[120px] whitespace-nowrap">Incident Ref</TableHead>
                <TableHead className="w-[130px] whitespace-nowrap">Status</TableHead>
                <TableHead className="w-[140px] whitespace-nowrap">Responsible</TableHead>
                <TableHead className="w-[100px] whitespace-nowrap">Due Date</TableHead>
                <TableHead className="w-[110px] whitespace-nowrap">Retest State</TableHead>
                <TableHead className="text-right w-[130px] whitespace-nowrap">Verification</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredActions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="py-8 text-center text-[#71847E] text-xs">
                    No CAPA actions match the selected filter criteria.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedActions.map((act) => {
                  const isRetested = !!act.retestResult;
                  const isCompliant = act.retestResult?.compliant;

                  return (
                    <TableRow
                      key={act.id}
                      className="hover:bg-[#F6F9F8] cursor-pointer transition-colors"
                      onClick={() => setInspectCapa(act)}
                    >
                      <TableCell className="font-mono text-[#174F49] font-bold whitespace-nowrap">
                        {act.code}
                      </TableCell>

                      <TableCell className="whitespace-nowrap">
                        <span
                          className={cn(
                            "inline-block px-1.5 py-0.5 rounded text-[10px] font-mono font-medium uppercase",
                            act.type === "Corrective"
                              ? "bg-[#FEF9EE] text-[#D69A36] border border-[#F6E2B3]"
                              : "bg-[#EAF2EF] text-[#174F49] border border-[#B9DED3]"
                          )}
                        >
                          {act.type}
                        </span>
                      </TableCell>

                      <TableCell className="max-w-[280px]">
                        <div
                          title={act.title}
                          className="font-semibold text-xs text-[#263B38] leading-tight truncate"
                        >
                          {act.title}
                        </div>
                        <div
                          title={`Target Unit: ${act.stage}`}
                          className="text-[10px] text-[#71847E] font-mono mt-0.5 truncate"
                        >
                          Target Unit: {act.stage}
                        </div>
                      </TableCell>

                      <TableCell className="whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedIncidentId(act.incidentId || "inc-01");
                          }}
                          className="font-mono text-xs text-[#174F49] hover:underline hover:text-[#38AFA0] flex items-center gap-1"
                        >
                          {act.incidentRef}
                          <ExternalLink className="h-2.5 w-2.5 opacity-60" />
                        </button>
                      </TableCell>

                      <TableCell className="whitespace-nowrap">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono uppercase font-medium",
                            act.status === "Completed" &&
                              "bg-[#EDF7F2] text-[#27845F] border border-[#C5E6D6]",
                            act.status === "Pending_Signoff" &&
                              "bg-[#FEF9EE] text-[#D69A36] border border-[#F6E2B3]",
                            act.status === "In_Progress" &&
                              "bg-[#EFF6FA] text-[#438BB5] border border-[#BFDCED]",
                            act.status === "Assigned" &&
                              "bg-[#F6F9F8] text-[#71847E] border border-[#E1EAE6]"
                          )}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          {act.status.replace("_", " ")}
                        </span>
                      </TableCell>

                      <TableCell className="text-xs text-[#263B38] font-medium max-w-[150px] truncate whitespace-nowrap" title={act.owner}>
                        {act.owner}
                      </TableCell>

                      <TableCell className="font-mono text-xs text-[#71847E] whitespace-nowrap">{act.deadline}</TableCell>

                      <TableCell className="whitespace-nowrap">
                        {isRetested ? (
                          <span
                            className={cn(
                              "text-[10px] font-mono font-medium px-1.5 py-0.5 rounded border inline-flex items-center gap-1",
                              isCompliant
                                ? "bg-[#EDF7F2] text-[#27845F] border-[#C5E6D6]"
                                : "bg-[#FDF2F2] text-[#D45F5F] border-[#F8D7D7]"
                            )}
                          >
                            <FlaskConical className="h-3 w-3" />
                            {act.retestResult?.value} {act.retestResult?.unit}
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono text-[#71847E] italic">
                            Retest Pending
                          </span>
                        )}
                      </TableCell>

                      <TableCell className="text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        {act.doeVerified ? (
                          <span className="inline-flex items-center gap-1 text-[10px] text-[#27845F] font-mono font-medium bg-[#EDF7F2] px-2 py-1 rounded border border-[#C5E6D6]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            DoE Sealed
                          </span>
                        ) : act.status === "Pending_Signoff" ? (
                          <Button
                            variant="primary"
                            size="sm"
                            className="h-7 text-[10px] font-mono px-2"
                            onClick={() => handleOpenSignoff(act)}
                          >
                            <Award className="h-3 w-3 mr-1" />
                            Sign Off
                          </Button>
                        ) : (
                          <Button
                            variant="secondary"
                            size="sm"
                            className="h-7 text-[10px] font-mono px-2"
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

          <Pagination
            currentPage={safeCapaPage}
            totalItems={filteredActions.length}
            pageSize={capaPageSize}
            onPageChange={setCapaPage}
            onPageSizeChange={setCapaPageSize}
            pageSizeOptions={[5, 6, 10, 20]}
            itemLabel="work orders"
          />
        </div>
      </div>

      {/* Modal 1: Create Work Order (CAPA) */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create Corrective / Preventive Work Order (CAPA)"
        description="Formal dispatch of remedial operational intervention linked to incident investigation."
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
        <form onSubmit={handleCreateCapa} className="space-y-3.5 text-xs">
          <div>
            <label className="text-[11px] font-medium text-[#263B38] block mb-1">
              Work Order Mandate Title <span className="text-[#D45F5F]">*</span>
            </label>
            <Input
              placeholder="e.g. Recalibrate PAC coagulant dosing pump stroke & replace seal"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
                Linked Incident
              </label>
              <Select
                value={newIncidentId}
                onChange={(e) => setNewIncidentId(e.target.value)}
              >
                {incidents.map((inc) => (
                  <option key={inc.id} value={inc.id}>
                    {inc.incidentCode} ({inc.stageName})
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
                Target Treatment Stage
              </label>
              <Select
                value={newStage}
                onChange={(e) => setNewStage(e.target.value)}
              >
                <option value="Screening & Equalization Tank">Screening & Equalization Tank</option>
                <option value="Coagulation & Flocculation">Coagulation & Flocculation</option>
                <option value="Primary Lamella Clarifier">Primary Lamella Clarifier</option>
                <option value="Aeration Basins (Activated Sludge)">Aeration Basins (Activated Sludge)</option>
                <option value="Secondary Clarifier & RAS/WAS">Secondary Clarifier & RAS/WAS</option>
                <option value="Tertiary Filtration & Final Outfall">Tertiary Filtration & Final Outfall</option>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
                Action Type
              </label>
              <Select
                value={newType}
                onChange={(e) => setNewType(e.target.value as "Corrective" | "Preventive")}
              >
                <option value="Corrective">Corrective Action</option>
                <option value="Preventive">Preventive Action</option>
              </Select>
            </div>

            <div>
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
                Priority Tier
              </label>
              <Select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as CapaAction["priority"])}
              >
                <option value="P1 - Critical">P1 - Critical (Immediate)</option>
                <option value="P2 - High">P2 - High (24h)</option>
                <option value="P3 - Normal">P3 - Normal (Scheduled)</option>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
                Responsible Engineer / Owner
              </label>
              <Select
                value={newOwner}
                onChange={(e) => setNewOwner(e.target.value)}
              >
                <option value="Tariqul Islam (Lead Chemist)">Tariqul Islam (Lead Chemist)</option>
                <option value="M. Rahman (Mechanical Tech)">M. Rahman (Mechanical Tech)</option>
                <option value="Shahana Akter (Instrumentation)">Shahana Akter (Instrumentation)</option>
                <option value="Kazi Rafiq (Shift Supervisor)">Kazi Rafiq (Shift Supervisor)</option>
              </Select>
            </div>

            <div>
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
                Target Due Date
              </label>
              <Input
                type="date"
                value={newDeadline}
                onChange={(e) => setNewDeadline(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-medium text-[#263B38] block mb-1">
              Implementation Notes & Engineering Requirements
            </label>
            <Input
              placeholder="Detail required spares, isolation tags, or interlocking logic"
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
            />
          </div>
        </form>
      </Modal>

      {/* Modal 2: Retest Verification Gate */}
      {selectedCapa && (
        <Modal
          isOpen={isRetestModalOpen}
          onClose={() => {
            setIsRetestModalOpen(false);
            setSelectedCapa(null);
          }}
          title={`Retest Verification Gate: ${selectedCapa.code}`}
          description={`Record statutory post-remedial laboratory test for "${selectedCapa.title}".`}
          size="md"
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setIsRetestModalOpen(false);
                  setSelectedCapa(null);
                }}
              >
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleSubmitRetest}>
                Submit Retest Verification
              </Button>
            </div>
          }
        >
          <form onSubmit={handleSubmitRetest} className="space-y-3.5 text-xs">
            <div className="rounded-lg bg-[#F6F9F8] p-3 border border-[#E1EAE6] text-xs">
              <div className="flex justify-between font-mono text-[10px] text-[#71847E]">
                <span>MANDATE REF: {selectedCapa.code}</span>
                <span>INCIDENT: {selectedCapa.incidentRef}</span>
              </div>
              <div className="font-bold text-[#263B38] mt-1">{selectedCapa.title}</div>
              <div className="text-[11px] text-[#71847E] mt-0.5">Target: {selectedCapa.stage}</div>
            </div>

            <div>
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
                Retest Parameter
              </label>
              <Select
                value={retestParam}
                onChange={(e) => handleRetestParamChange(e.target.value)}
              >
                <option value="COD (Effluent)">Chemical Oxygen Demand (COD)</option>
                <option value="Biological DO (Aeration)">Dissolved Oxygen (DO)</option>
                <option value="Total Suspended Solids (TSS)">Total Suspended Solids (TSS)</option>
                <option value="Discharge pH">Discharge pH</option>
                <option value="Sludge Blanket Height">Sludge Blanket Height</option>
              </Select>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-medium text-[#263B38] block mb-1">
                  Retest Value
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
                <label className="text-[11px] font-medium text-[#263B38] block mb-1">
                  Unit
                </label>
                <Input value={retestUnit} disabled className="bg-[#F6F9F8]" />
              </div>

              <div>
                <label className="text-[11px] font-medium text-[#263B38] block mb-1">
                  Statutory Limit
                </label>
                <Input value={retestLimit} disabled className="bg-[#F6F9F8]" />
              </div>
            </div>

            {/* Dynamic Compliance Indicator */}
            {(() => {
              const val = parseFloat(retestValue);
              const lim = parseFloat(retestLimit);
              const passes = !isNaN(val) && val <= lim;

              return (
                <div
                  className={cn(
                    "rounded-lg p-3 border text-xs flex items-center justify-between",
                    passes
                      ? "bg-[#EDF7F2] border-[#C5E6D6] text-[#27845F]"
                      : "bg-[#FDF2F2] border-[#F8D7D7] text-[#D45F5F]"
                  )}
                >
                  <div className="flex items-center gap-2">
                    {passes ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                    )}
                    <div>
                      <div className="font-bold">
                        {passes ? "Compliant with Bangladesh ECR 2023" : "Breaches Statutory Limit"}
                      </div>
                      <div className="text-[10px] opacity-80">
                        {passes
                          ? "Result clears retest verification gate. Ready for DoE Sign-Off."
                          : "Result exceeds allowable limit. Work order must remain in active remediation."}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-xs">
                    {passes ? "PASSED" : "FAILED"}
                  </span>
                </div>
              );
            })()}

            <div>
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
                Certifying Analyst / Tester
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

      {/* Modal 3: DoE Attestation Sign-Off Modal */}
      <Modal
        isOpen={isSignoffModalOpen}
        onClose={() => setIsSignoffModalOpen(false)}
        title="Department of Environment (DoE) Incident Sign-Off"
        description="Formal statutory closure of incident investigation and verification of remedial actions."
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button variant="secondary" size="sm" onClick={() => setIsSignoffModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={!statutoryAgreed}
              onClick={handleSubmitSignoff}
            >
              Submit Attestation & Lock
            </Button>
          </div>
        }
      >
        <form onSubmit={handleSubmitSignoff} className="space-y-3.5 text-xs">
          <div>
            <label className="text-[11px] font-medium text-[#263B38] block mb-1">
              Select CAPA Action to Sign Off
            </label>
            <Select
              value={signoffCapaId}
              onChange={(e) => setSignoffCapaId(e.target.value)}
            >
              {capaActions.map((act) => (
                <option key={act.id} value={act.id}>
                  {act.code}: {act.title} ({act.status.replace("_", " ")})
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
                Certifying ETP Officer
              </label>
              <Input
                value={certifyingOfficer}
                onChange={(e) => setCertifyingOfficer(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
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
            <label className="text-[11px] font-medium text-[#263B38] block mb-1">
              Statutory Declaration
            </label>
            <div className="rounded-lg bg-[#F6F9F8] p-3 border border-[#E1EAE6] text-[11px] text-[#71847E] font-sans leading-relaxed">
              I hereby certify under penalty of administrative sanctions that all corrective actions specified above have been inspected and verified against the effluent discharge standards set forth in Bangladesh Environment Conservation Rules (ECR) 2023 Schedule 12.
            </div>
          </div>

          <label className="flex items-start gap-2.5 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={statutoryAgreed}
              onChange={(e) => setStatutoryAgreed(e.target.checked)}
              className="mt-0.5 accent-[#27845F] rounded h-4 w-4"
            />
            <span className="text-[11px] text-[#263B38] leading-tight select-none">
              I confirm laboratory retest parameters are verified and attest full compliance.
            </span>
          </label>
        </form>
      </Modal>

      {/* Drawer: Inspect Action Dossier & Audit Log */}
      {inspectCapa && (
        <Drawer
          isOpen={!!inspectCapa}
          onClose={() => setInspectCapa(null)}
          title={`CAPA Audit Record: ${inspectCapa.code}`}
          subtitle={`${inspectCapa.title} • Target: ${inspectCapa.stage}`}
          badge={{
            label: inspectCapa.status.replace("_", " "),
            variant: inspectCapa.doeVerified
              ? "success"
              : inspectCapa.status === "Pending_Signoff"
              ? "warning"
              : "info",
          }}
          size="xl"
          footer={
            <div className="flex items-center justify-between w-full">
              <div className="text-[11px] font-mono text-[#71847E]">
                Responsible: {inspectCapa.owner}
              </div>
              <div className="flex items-center gap-2">
                {!inspectCapa.doeVerified && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      const target = inspectCapa;
                      setInspectCapa(null);
                      handleOpenRetest(target);
                    }}
                  >
                    Open Retest Gate
                  </Button>
                )}
                <Button variant="secondary" size="sm" onClick={() => setInspectCapa(null)}>
                  Close
                </Button>
              </div>
            </div>
          }
        >
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] p-3 shadow-2xs">
                <span className="text-[10px] uppercase font-mono text-[#71847E] block">Type & Priority</span>
                <span className="font-bold text-[#263B38] text-sm mt-0.5 block">
                  {inspectCapa.type} • {inspectCapa.priority}
                </span>
              </div>
              <div className="rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] p-3 shadow-2xs">
                <span className="text-[10px] uppercase font-mono text-[#71847E] block">Status</span>
                <span className="font-bold text-[#174F49] text-sm mt-0.5 block">
                  {inspectCapa.status.replace("_", " ")}
                </span>
              </div>
              <div className="rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] p-3 shadow-2xs">
                <span className="text-[10px] uppercase font-mono text-[#71847E] block">DoE Verification</span>
                <span className={cn("font-bold text-sm mt-0.5 block", inspectCapa.doeVerified ? "text-[#27845F]" : "text-[#D69A36]")}>
                  {inspectCapa.doeVerified ? "Verified & Sealed" : "Pending Attestation"}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-4 shadow-2xs">
              <span className="text-[10px] uppercase font-mono text-[#71847E] block font-semibold">
                Engineering Mandate & Field Notes
              </span>
              <p className="text-[#263B38] text-xs mt-1 leading-relaxed">
                {inspectCapa.notes || "Standard preventive maintenance cycle."}
              </p>
              <div className="text-[11px] text-[#71847E] mt-3 pt-2.5 border-t border-[#E1EAE6] flex justify-between">
                <span>Responsible Owner: <strong className="text-[#263B38]">{inspectCapa.owner}</strong></span>
                <span>Due Date: <strong className="text-[#263B38]">{inspectCapa.deadline}</strong></span>
              </div>
            </div>

            {/* Retest Details */}
            <div className="space-y-2">
              <h5 className="text-[11px] font-bold uppercase tracking-wide text-[#174F49] flex items-center gap-1.5">
                <FlaskConical className="h-3.5 w-3.5 text-[#38AFA0]" />
                Laboratory Retest Record
              </h5>
              {inspectCapa.retestResult ? (
                <div className="rounded-xl border border-[#C5E6D6] bg-[#EDF7F2] p-4 space-y-1.5 text-xs font-mono shadow-2xs">
                  <div className="flex justify-between">
                    <span className="text-[#71847E]">Parameter Tested:</span>
                    <span className="font-bold text-[#174F49]">{inspectCapa.retestResult.parameter}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#71847E]">Retest Value:</span>
                    <span className="font-bold text-[#27845F]">
                      {inspectCapa.retestResult.value} {inspectCapa.retestResult.unit} (Limit: ≤ {inspectCapa.retestResult.thresholdLimit})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#71847E]">Tested At & Analyst:</span>
                    <span className="text-[#263B38]">{inspectCapa.retestResult.testedAt} by {inspectCapa.retestResult.testedBy}</span>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] p-4 text-center text-[#71847E] text-[11px]">
                  No statutory retest has been submitted yet. Click &quot;Open Retest Gate&quot; to log results.
                </div>
              )}
            </div>
          </div>
        </Drawer>
      )}
    </div>
  );
}
