"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { SeverityBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, SearchInput, Select } from "@/components/ui/input";
import { Tabs } from "@/components/ui/tabs";
import { Modal } from "@/components/ui/modal";
import { Drawer } from "@/components/ui/drawer";
import { Pagination } from "@/components/ui/pagination";
import { IncidentRecord, IncidentSeverity } from "@/types";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  ShieldAlert,
  Plus,
  Search,
  Wrench,
  Disc,
  History,
  Activity,
  CheckCircle2,
  Gauge,
} from "lucide-react";
import { useAppStore } from "@/lib/store/app-store";

export default function IncidentCenterPage() {
  const router = useRouter();
  const {
    incidents,
    createIncident,
    updateIncidentStatus,
    createCapaAction,
    setSelectedIncidentId,
    addToast,
  } = useAppStore();

  const [activeTab, setActiveTab] = React.useState<"active" | "resolved" | "all">("active");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [severityFilter, setSeverityFilter] = React.useState("all");
  const [trainFilter, setTrainFilter] = React.useState("all");
  const [sortBy, setSortBy] = React.useState<"date_desc" | "date_asc" | "severity">("date_desc");
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(5);
  const [drawerTab, setDrawerTab] = React.useState<"overview" | "telemetry" | "timeline">("overview");

  const [activeIncidentId, setActiveIncidentId] = React.useState<string | null>(null);
  const selectedIncident = activeIncidentId ? incidents.find((i) => i.id === activeIncidentId) ?? null : null;
  const setSelectedIncident = React.useCallback(
    (inc: IncidentRecord | null) => {
      setActiveIncidentId(inc ? inc.id : null);
      setSelectedIncidentId(inc ? inc.id : null);
    },
    [setSelectedIncidentId]
  );

  // Synchronize deep-link query parameter (?id=inc-02) on client mount
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlId = params.get("id");
      if (urlId) {
        const timer = setTimeout(() => {
          setActiveIncidentId(urlId);
        }, 0);
        return () => clearTimeout(timer);
      }
    }
  }, []);

  const [isNewModalOpen, setIsNewModalOpen] = React.useState(false);

  // New incident form state
  const [newTitle, setNewTitle] = React.useState("");
  const [newStage, setNewStage] = React.useState("Aeration Basins (Activated Sludge)");
  const [newTrain, setNewTrain] = React.useState<"Train A" | "Train B">("Train B");
  const [newSeverity, setNewSeverity] = React.useState<IncidentSeverity>("critical");
  const [newParameter, setNewParameter] = React.useState("Dissolved Oxygen (DO)");
  const [newRecordedValue, setNewRecordedValue] = React.useState("1.42 mg/L");
  const [newThresholdLimit, setNewThresholdLimit] = React.useState("Min 2.00 mg/L");
  const [newEngineer, setNewEngineer] = React.useState("Tariqul Islam (Lead ETP Chemist)");
  const [newContainment, setNewContainment] = React.useState("Standby blower engaged; throttled influent hydraulic valve.");

  // Filtering and Sorting
  const filteredIncidents = React.useMemo(() => {
    return incidents
      .filter((inc) => {
        const matchesSearch =
          inc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          inc.incidentCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
          inc.stageName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          inc.parameterBreached.toLowerCase().includes(searchQuery.toLowerCase());

        let matchesTab = true;
        if (activeTab === "active") {
          matchesTab = inc.status !== "resolved" && inc.status !== "verified";
        } else if (activeTab === "resolved") {
          matchesTab = inc.status === "resolved" || inc.status === "verified";
        }

        const matchesSeverity = severityFilter === "all" || inc.severity === severityFilter;
        const matchesTrain = trainFilter === "all" || inc.train === trainFilter;

        return matchesSearch && matchesTab && matchesSeverity && matchesTrain;
      })
      .sort((a, b) => {
        if (sortBy === "date_desc") {
          return new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime();
        } else if (sortBy === "date_asc") {
          return new Date(a.detectedAt).getTime() - new Date(b.detectedAt).getTime();
        } else if (sortBy === "severity") {
          const rank = { critical: 3, warning: 2, info: 1, resolved: 0 };
          return rank[b.severity] - rank[a.severity];
        }
        return 0;
      });
  }, [incidents, searchQuery, activeTab, severityFilter, trainFilter, sortBy]);

  const safeCurrentPage = Math.min(currentPage, Math.max(1, Math.ceil(filteredIncidents.length / pageSize)));

  const paginatedIncidents = React.useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return filteredIncidents.slice(start, start + pageSize);
  }, [filteredIncidents, safeCurrentPage, pageSize]);

  // Handle Create Incident Form Submission
  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      addToast({
        title: "Title Required",
        description: "Please specify an incident title/headline.",
        type: "error",
      });
      return;
    }

    const created = createIncident({
      title: newTitle,
      stageName: newStage,
      train: newTrain,
      severity: newSeverity,
      status: "detected",
      detectedAt: new Date().toISOString(),
      durationMinutes: 5,
      parameterBreached: newParameter,
      recordedValue: newRecordedValue,
      thresholdLimit: newThresholdLimit,
      assignedEngineer: newEngineer,
      containmentAction: newContainment,
      evidenceItemsCount: 1,
    });

    setIsNewModalOpen(false);
    setSelectedIncident(created);
    setSelectedIncidentId(created.id);
  };

  // Dispatch CAPA work order from incident
  const handleDispatchCapa = () => {
    if (!selectedIncident) return;

    const capa = createCapaAction({
      title: `Remedial Action for ${selectedIncident.incidentCode}: ${selectedIncident.title}`,
      incidentRef: selectedIncident.incidentCode,
      incidentId: selectedIncident.id,
      stage: selectedStageName(selectedIncident.stageName),
      type: "Corrective",
      priority: selectedIncident.severity === "critical" ? "P1 - Critical" : "P2 - High",
      status: "Assigned",
      owner: selectedIncident.assignedEngineer,
      deadline: "2026-12-05",
      notes: `Corrective protocol initiated for ${selectedIncident.parameterBreached} exceedance (${selectedIncident.recordedValue}).`,
      retestRequired: true,
      doeVerified: false,
    });

    updateIncidentStatus(selectedIncident.id, "corrective_action", `Dispatched CAPA Work Order ${capa.code}`);
    setSelectedIncident(null);
    router.push("/resolution");
  };

  const selectedStageName = (name: string) => {
    return name || "ETP Treatment Stage";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="workspace-page-heading">
        <div>
          <h1 className="text-base font-bold uppercase tracking-wide text-[var(--workspace-ink)] flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-[var(--workspace-danger)]" />
            Incident review
          </h1>
          <p className="mt-1 text-sm text-[var(--workspace-muted)] font-sans">
            Prioritise the observations that need attention, assign ownership and follow the evidence.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="destructive" size="sm" onClick={() => setIsNewModalOpen(true)}>
            <Plus className="h-3.5 w-3.5 mr-1" />
            Log an observation
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        tabs={[
          {
            id: "active",
            label: "Active Breaches",
            badge: incidents.filter((i) => i.status !== "resolved" && i.status !== "verified").length,
          },
          {
            id: "resolved",
            label: "Resolved & Verified Dossiers",
            badge: incidents.filter((i) => i.status === "resolved" || i.status === "verified").length,
          },
          { id: "all", label: "All Incident History", badge: incidents.length },
        ]}
        activeTab={activeTab}
        onChange={(tabId) => setActiveTab(tabId as "active" | "resolved" | "all")}
      />

      {/* Filter / Search Bar */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-3 bg-[var(--workspace-surface)] p-3.5 rounded-xl border border-[var(--workspace-border)] shadow-xs">
        <div className="w-full lg:w-72">
          <SearchInput
            placeholder="Search incident code, parameter, or stage..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto text-sm">
          {/* Severity filter */}
          <Select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="w-36 text-sm"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical Only</option>
            <option value="warning">Warning Only</option>
            <option value="resolved">Resolved</option>
          </Select>

          {/* Train filter */}
          <Select
            value={trainFilter}
            onChange={(e) => setTrainFilter(e.target.value)}
            className="w-32 text-sm"
          >
            <option value="all">All Trains</option>
            <option value="Train A">Train A</option>
            <option value="Train B">Train B</option>
          </Select>

          {/* Sort order */}
          <Select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "date_desc" | "date_asc" | "severity")}
            className="w-36 text-sm"
          >
            <option value="date_desc">Newest First</option>
            <option value="date_asc">Oldest First</option>
            <option value="severity">Highest Severity</option>
          </Select>
        </div>
      </div>

      {/* Incidents Table */}
      <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] overflow-x-auto shadow-xs">
        <Table className="min-w-[880px]">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[120px] whitespace-nowrap">Incident Code</TableHead>
              <TableHead className="w-[100px] whitespace-nowrap">Severity</TableHead>
              <TableHead className="min-w-[220px]">Event Headline & Unit Stage</TableHead>
              <TableHead className="w-[150px] whitespace-nowrap">Breached Telemetry</TableHead>
              <TableHead className="w-[140px] whitespace-nowrap">Triage State</TableHead>
              <TableHead className="w-[140px] whitespace-nowrap">Assigned Engineer</TableHead>
              <TableHead className="text-right w-[110px] whitespace-nowrap">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredIncidents.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-sm text-[var(--workspace-muted)]">
                  No incidents match the selected filter criteria.
                </TableCell>
              </TableRow>
            ) : (
              paginatedIncidents.map((inc) => (
                <TableRow
                  key={inc.id}
                  onClick={() => {
                    setSelectedIncident(inc);
                    setSelectedIncidentId(inc.id);
                  }}
                  className="group cursor-pointer hover:bg-[var(--workspace-canvas)] transition-colors"
                >
                  <TableCell className="font-mono text-[var(--workspace-ink)] font-bold whitespace-nowrap">
                    {inc.incidentCode}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <SeverityBadge severity={inc.severity} />
                  </TableCell>
                  <TableCell className="max-w-[280px]">
                    <div
                      title={inc.title}
                      className="font-semibold text-sm text-[var(--workspace-text)] group-hover:text-[var(--workspace-ink)] transition-colors truncate"
                    >
                      {inc.title}
                    </div>
                    <div
                      title={`Stage: ${inc.stageName} • ${inc.train}`}
                      className="text-[12px] text-[var(--workspace-muted)] font-mono mt-0.5 truncate"
                    >
                      Stage: <span className="text-[var(--workspace-text)]">{inc.stageName}</span> • {inc.train}
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <div className="font-mono text-sm font-bold text-[var(--workspace-danger)]">
                      {inc.recordedValue}
                    </div>
                    <div className="text-[12px] text-[var(--workspace-muted)] font-mono">
                      Limit: {inc.thresholdLimit}
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[12px] font-mono uppercase bg-[var(--workspace-soft)] border border-[var(--workspace-tint)] text-[var(--workspace-ink)] font-medium">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--workspace-accent)]" />
                      {inc.status.replace("_", " ")}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm text-[var(--workspace-text)] font-medium whitespace-nowrap">
                    {inc.assignedEngineer}
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <Button
                      variant="outline"
                      size="xs"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedIncident(inc);
                        setSelectedIncidentId(inc.id);
                      }}
                    >
                      Triage Dossier
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* Modern Interactive Pagination */}
        <Pagination
          currentPage={safeCurrentPage}
          totalItems={filteredIncidents.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
          pageSizeOptions={[5, 10, 20]}
          itemLabel="incidents"
        />
      </div>

      {/* Selected Incident Triage Dossier Drawer (Enterprise Modernized) */}
      {selectedIncident && (
        <Drawer
          isOpen={!!selectedIncident}
          onClose={() => setSelectedIncident(null)}
          title={`Incident Dossier: ${selectedIncident.incidentCode}`}
          subtitle={`${selectedIncident.title} • Detected in ${selectedIncident.stageName} (${selectedIncident.train})`}
          badge={{
            label: selectedIncident.severity.toUpperCase(),
            variant:
              selectedIncident.severity === "critical"
                ? "critical"
                : selectedIncident.severity === "warning"
                ? "warning"
                : "info",
          }}
          size="xl"
          footer={
            <div className="flex flex-col sm:flex-row w-full items-stretch sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedIncidentId(selectedIncident.id);
                    setActiveIncidentId(null);
                    router.push("/flight-recorder");
                  }}
                  title="Inspect flight blackbox"
                >
                  <Disc className="h-3.5 w-3.5 mr-1 text-[var(--workspace-accent)]" />
                  Blackbox Replay
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedIncidentId(selectedIncident.id);
                    setActiveIncidentId(null);
                    router.push("/investigation");
                  }}
                  title="Investigate causal evidence"
                >
                  <Search className="h-3.5 w-3.5 mr-1 text-[var(--workspace-ink)]" />
                  Causal Analysis
                </Button>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                {selectedIncident.status !== "resolved" && selectedIncident.status !== "verified" && (
                  <Button variant="primary" size="sm" onClick={handleDispatchCapa}>
                    <Wrench className="h-3.5 w-3.5 mr-1" />
                    Dispatch CAPA Work Order
                  </Button>
                )}
                <Button variant="secondary" size="sm" onClick={() => setSelectedIncident(null)}>
                  Close
                </Button>
              </div>
            </div>
          }
        >
          <div className="space-y-4">
            {/* Drawer Sub-Navigation Tabs */}
            <div className="flex items-center gap-1 border-b border-[var(--workspace-border)] pb-2 text-sm font-medium text-[var(--workspace-muted)]">
              <button
                onClick={() => setDrawerTab("overview")}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors font-medium",
                  drawerTab === "overview"
                    ? "bg-[var(--workspace-ink)] text-[var(--workspace-surface)] shadow-2xs font-semibold"
                    : "hover:bg-[var(--workspace-soft)] hover:text-[var(--workspace-ink)]"
                )}
              >
                <Activity className="h-3.5 w-3.5" />
                <span>Overview & Containment</span>
              </button>

              <button
                onClick={() => setDrawerTab("telemetry")}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors font-medium",
                  drawerTab === "telemetry"
                    ? "bg-[var(--workspace-ink)] text-[var(--workspace-surface)] shadow-2xs font-semibold"
                    : "hover:bg-[var(--workspace-soft)] hover:text-[var(--workspace-ink)]"
                )}
              >
                <Gauge className="h-3.5 w-3.5" />
                <span>Sensor Telemetry & Limits</span>
              </button>

              <button
                onClick={() => setDrawerTab("timeline")}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors font-medium",
                  drawerTab === "timeline"
                    ? "bg-[var(--workspace-ink)] text-[var(--workspace-surface)] shadow-2xs font-semibold"
                    : "hover:bg-[var(--workspace-soft)] hover:text-[var(--workspace-ink)]"
                )}
              >
                <History className="h-3.5 w-3.5" />
                <span>Audit Trail ({selectedIncident.history?.length || 0})</span>
              </button>
            </div>

            {/* TAB 1: OVERVIEW & CONTAINMENT */}
            {drawerTab === "overview" && (
              <div className="space-y-4 text-sm">
                {/* 2x2 Metric Cards (Spacious, No Truncation!) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Card 1: Severity & Status */}
                  <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-3.5 shadow-2xs">
                    <span className="text-[12px] font-mono uppercase tracking-wider text-[var(--workspace-muted)] block mb-1">
                      Breach Severity & Status
                    </span>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <SeverityBadge severity={selectedIncident.severity} />
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[12px] font-mono uppercase font-semibold bg-[var(--workspace-soft)] text-[var(--workspace-ink)] border border-[var(--workspace-tint)]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--workspace-accent)]" />
                        {selectedIncident.status.replace("_", " ")}
                      </span>
                      <span className="inline-flex items-center text-[12px] font-mono font-bold px-1.5 py-0.5 rounded bg-[var(--workspace-soft)] text-[var(--workspace-success)] border border-[#C5E6D6]">
                        REAL DATA
                      </span>
                    </div>
                  </div>

                  {/* Card 2: Breached Parameter Full Name */}
                  <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-3.5 shadow-2xs">
                    <span className="text-[12px] font-mono uppercase tracking-wider text-[var(--workspace-muted)] block mb-1">
                      Breached Parameter
                    </span>
                    <div className="text-sm font-bold text-[var(--workspace-text)] leading-tight">
                      {selectedIncident.parameterBreached}
                    </div>
                    <span className="text-[12px] text-[var(--workspace-muted)] font-mono block mt-1">
                      Unit: {selectedIncident.stageName}
                    </span>
                  </div>

                  {/* Card 3: Recorded Value with Impact Color */}
                  <div className="rounded-xl border border-[#FAD2D2] bg-gradient-to-br from-[var(--workspace-surface)] to-[#FDF8F8] p-3.5 shadow-2xs">
                    <span className="text-[12px] font-mono uppercase tracking-wider text-[var(--workspace-danger)] block mb-1">
                      Recorded Sensor Level
                    </span>
                    <div className="text-xl font-bold font-mono text-[var(--workspace-danger)] tracking-tight">
                      {selectedIncident.recordedValue}
                    </div>
                    <span className="text-[12px] text-[var(--workspace-danger)] font-mono block mt-0.5 font-semibold">
                      Violation delta active
                    </span>
                  </div>

                  {/* Card 4: Statutory Standard */}
                  <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-3.5 shadow-2xs">
                    <span className="text-[12px] font-mono uppercase tracking-wider text-[var(--workspace-muted)] block mb-1">
                      DoE Statutory Standard Limit
                    </span>
                    <div className="text-xl font-bold font-mono text-[var(--workspace-ink)] tracking-tight">
                      {selectedIncident.thresholdLimit}
                    </div>
                    <span className="text-[12px] text-[var(--workspace-muted)] font-mono block mt-0.5">
                      Bangladesh ECR 2023 Outfall Standard
                    </span>
                  </div>
                </div>

                {/* Assigned Chemist & Retest Card */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] shadow-2xs">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-[var(--workspace-ink)] text-[var(--workspace-surface)] flex items-center justify-center font-bold text-sm shadow-xs">
                      TI
                    </div>
                    <div>
                      <span className="text-[12px] font-mono uppercase text-[var(--workspace-muted)] block">
                        Assigned Lead Chemist
                      </span>
                      <span className="font-bold text-[var(--workspace-ink)] text-sm">
                        {selectedIncident.assignedEngineer}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {selectedIncident.status === "detected" && (
                      <Button
                        size="xs"
                        variant="primary"
                        onClick={() => {
                          updateIncidentStatus(selectedIncident.id, "containment");
                          setSelectedIncident({ ...selectedIncident, status: "containment" });
                        }}
                      >
                        Engage Containment Protocol
                      </Button>
                    )}
                    {selectedIncident.status === "containment" && (
                      <span className="bg-[var(--workspace-soft)] text-[var(--workspace-success)] border border-[#C5E6D6] px-2.5 py-1 rounded text-[12px] font-mono font-bold flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        Containment Active
                      </span>
                    )}
                    {selectedIncident.retestStatus && (
                      <span className="bg-[#EFF6FA] text-[var(--workspace-info)] border border-[#BFDCED] px-2.5 py-1 rounded text-[12px] font-mono font-bold">
                        Retest: {selectedIncident.retestStatus.toUpperCase()}
                      </span>
                    )}
                  </div>
                </div>

                {/* Active Containment Protocol Measures */}
                <div className="rounded-xl border border-[#BFDCED] bg-[#EFF6FA]/70 p-4 shadow-2xs">
                  <div className="flex items-center gap-2 text-[var(--workspace-info)] font-bold uppercase text-[12px] mb-1.5">
                    <ShieldAlert className="h-4 w-4" />
                    <span>Active Emergency Containment Protocol</span>
                  </div>
                  <p className="text-[var(--workspace-text)] text-sm font-sans leading-relaxed">
                    {selectedIncident.containmentAction}
                  </p>
                </div>
              </div>
            )}

            {/* TAB 2: SENSOR TELEMETRY & BOUNDS */}
            {drawerTab === "telemetry" && (
              <div className="space-y-4 text-sm">
                <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-4 shadow-2xs">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-bold text-[var(--workspace-ink)] uppercase font-mono text-sm flex items-center gap-1.5">
                      <Gauge className="h-4 w-4 text-[var(--workspace-accent)]" />
                      SCADA Sensor Deviation Analysis
                    </span>
                    <span className="text-[12px] font-mono text-[var(--workspace-muted)]">Online Polling: 1s</span>
                  </div>

                  <div className="space-y-3 font-mono text-sm">
                    <div className="flex justify-between items-center py-1.5 border-b border-[var(--workspace-border)]">
                      <span className="text-[var(--workspace-muted)]">Online Transmitter Tag:</span>
                      <span className="font-bold text-[var(--workspace-ink)]">AER-DO-02B</span>
                    </div>
                    <div className="flex justify-between items-center py-1.5 border-b border-[var(--workspace-border)]">
                      <span className="text-[var(--workspace-muted)]">Monitored Treatment Stage:</span>
                      <span className="font-bold text-[var(--workspace-text)]">{selectedIncident.stageName}</span>
                    </div>
                    <div className="flex justify-between items-center py-1.5 border-b border-[var(--workspace-border)]">
                      <span className="text-[var(--workspace-muted)]">Process Train Identifier:</span>
                      <span className="font-bold text-[var(--workspace-text)]">{selectedIncident.train}</span>
                    </div>
                    <div className="flex justify-between items-center py-1.5 border-b border-[var(--workspace-border)]">
                      <span className="text-[var(--workspace-muted)]">Signal Protocol & Interface:</span>
                      <span className="text-[var(--workspace-text)]">Modbus RTU over RS-485 / 4-20mA</span>
                    </div>
                    <div className="flex justify-between items-center py-1.5 border-b border-[var(--workspace-border)]">
                      <span className="text-[var(--workspace-muted)]">First SCADA Alarm Timestamp:</span>
                      <span className="text-[var(--workspace-text)]">{selectedIncident.detectedAt} BST</span>
                    </div>
                  </div>

                  {/* Visual limit gauge bar */}
                  <div className="mt-4 pt-3 border-t border-[var(--workspace-border)]">
                    <div className="flex justify-between text-[12px] font-mono mb-1.5">
                      <span className="text-[var(--workspace-danger)] font-bold">Recorded: {selectedIncident.recordedValue}</span>
                      <span className="text-[var(--workspace-success)] font-bold">Standard: {selectedIncident.thresholdLimit}</span>
                    </div>
                    <div className="h-3 w-full bg-[var(--workspace-soft)] rounded-full overflow-hidden p-0.5 border border-[var(--workspace-tint)]">
                      <div className="h-full bg-gradient-to-r from-[var(--workspace-danger)] to-[var(--workspace-warning)] rounded-full w-[45%]" />
                    </div>
                    <p className="mt-2 text-[12px] text-[var(--workspace-muted)]">
                      Telemetry parameter breached safe biological processing envelopes. Automated containment interlocks triggered.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: AUDIT TRAIL & OPERATIONAL TIMELINE */}
            {drawerTab === "timeline" && (
              <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-4 shadow-2xs">
                <div className="flex items-center gap-2 text-[var(--workspace-ink)] font-bold uppercase text-[12px] font-mono mb-4">
                  <History className="h-4 w-4 text-[var(--workspace-accent)]" />
                  <span>Sequential Operational Audit Trail</span>
                </div>

                <div className="relative pl-6 space-y-5 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-[var(--workspace-border)]">
                  {selectedIncident.history?.map((h, i) => (
                    <div key={i} className="relative">
                      {/* Step circle node */}
                      <span className="absolute -left-6 top-1 h-3.5 w-3.5 rounded-full border-2 border-[var(--workspace-surface)] bg-[var(--workspace-accent)] shadow-xs" />
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                        <span className="font-semibold text-sm text-[var(--workspace-text)]">{h.action}</span>
                        <span className="text-[12px] font-mono text-[var(--workspace-muted)]">{h.timestamp}</span>
                      </div>
                      <p className="text-[12px] text-[var(--workspace-muted)] mt-0.5">
                        Logged by {selectedIncident.assignedEngineer} under ISO 14001 ETP Audit Log.
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Drawer>
      )}

      {/* Manual Incident Log Modal */}
      <Modal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        title="Report New ETP Operational Breach"
        description="Initiate control-room alarm triage and dispatch shift technician."
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button variant="secondary" size="sm" onClick={() => setIsNewModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" size="sm" onClick={handleCreateSubmit}>
              Dispatch Alarm & Triage
            </Button>
          </div>
        }
      >
        <form onSubmit={handleCreateSubmit} className="space-y-3 text-sm">
          <div>
            <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
              Incident Headline *
            </label>
            <Input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Scum Carryover at Secondary Clarifier"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                Treatment Unit Stage
              </label>
              <Select value={newStage} onChange={(e) => setNewStage(e.target.value)}>
                <option>Screening & Equalization Tank</option>
                <option>Coagulation & Flocculation</option>
                <option>Primary Lamella Clarifier</option>
                <option>Aeration Basins (Activated Sludge)</option>
                <option>Secondary Clarifier & RAS/WAS</option>
                <option>Tertiary Filtration & Final Outfall</option>
              </Select>
            </div>
            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                Treatment Line
              </label>
              <Select value={newTrain} onChange={(e) => setNewTrain(e.target.value as "Train A" | "Train B")}>
                <option value="Train A">Train A</option>
                <option value="Train B">Train B</option>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                Initial Severity
              </label>
              <Select value={newSeverity} onChange={(e) => setNewSeverity(e.target.value as IncidentSeverity)}>
                <option value="critical">Critical P1 (Immediate Threat)</option>
                <option value="warning">Warning P2 (Threshold Drift)</option>
                <option value="info">Advisory P3 (Maintenance)</option>
              </Select>
            </div>
            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                Breached Parameter
              </label>
              <Input
                value={newParameter}
                onChange={(e) => setNewParameter(e.target.value)}
                placeholder="e.g. Dissolved Oxygen (DO)"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                Recorded Exceedance Value
              </label>
              <Input
                value={newRecordedValue}
                onChange={(e) => setNewRecordedValue(e.target.value)}
                placeholder="e.g. 1.45 mg/L"
              />
            </div>
            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                Statutory Limit
              </label>
              <Input
                value={newThresholdLimit}
                onChange={(e) => setNewThresholdLimit(e.target.value)}
                placeholder="e.g. Min 2.00 mg/L"
              />
            </div>
          </div>

          <div>
            <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
              Immediate Containment Actions Taken
            </label>
            <Input
              value={newContainment}
              onChange={(e) => setNewContainment(e.target.value)}
              placeholder="e.g. Standby blower engaged; throttled influent hydraulic valve."
            />
          </div>

          <div>
            <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
              Assigned Engineer / Duty Chemist
            </label>
            <Input
              value={newEngineer}
              onChange={(e) => setNewEngineer(e.target.value)}
              placeholder="e.g. Tariqul Islam"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
