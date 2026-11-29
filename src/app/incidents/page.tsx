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
import { IncidentRecord, IncidentSeverity } from "@/types";
import {
  AlertTriangle,
  ShieldAlert,
  Plus,
  Search,
  Wrench,
  Disc,
  History,
} from "lucide-react";
import { useAppStore } from "@/lib/store/app-store";

export default function IncidentCenterPage() {
  const router = useRouter();
  const {
    incidents,
    createIncident,
    updateIncidentStatus,
    createCapaAction,
    selectedIncidentId,
    setSelectedIncidentId,
    addToast,
  } = useAppStore();

  const [activeTab, setActiveTab] = React.useState<"active" | "resolved" | "all">("active");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [severityFilter, setSeverityFilter] = React.useState("all");
  const [trainFilter, setTrainFilter] = React.useState("all");
  const [sortBy, setSortBy] = React.useState<"date_desc" | "date_asc" | "severity">("date_desc");

  const [activeIncidentId, setActiveIncidentId] = React.useState<string | null>(null);
  const currentIncidentId = activeIncidentId ?? selectedIncidentId;
  const selectedIncident = currentIncidentId ? incidents.find((i) => i.id === currentIncidentId) ?? null : null;
  const setSelectedIncident = React.useCallback(
    (inc: IncidentRecord | null) => {
      setActiveIncidentId(inc ? inc.id : null);
      setSelectedIncidentId(inc ? inc.id : null);
    },
    [setSelectedIncidentId]
  );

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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E1EAE6] pb-4">
        <div>
          <h1 className="text-base font-bold uppercase tracking-wide text-[#174F49] flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-[#D45F5F]" />
            Incident Center & Alarm Triage
          </h1>
          <p className="mt-1 text-xs text-[#71847E] font-sans">
            Wastewater threshold exceedance alerts, active containment protocols, and Bangladesh DoE incident dossiers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="destructive" size="sm" onClick={() => setIsNewModalOpen(true)}>
            <Plus className="h-3.5 w-3.5 mr-1" />
            Log Manual Incident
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
      <div className="flex flex-col lg:flex-row items-center justify-between gap-3 bg-[#FFFFFF] p-3.5 rounded-xl border border-[#E1EAE6] shadow-xs">
        <div className="w-full lg:w-72">
          <SearchInput
            placeholder="Search incident code, parameter, or stage..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto text-xs">
          {/* Severity filter */}
          <Select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="w-36 text-xs"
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
            className="w-32 text-xs"
          >
            <option value="all">All Trains</option>
            <option value="Train A">Train A</option>
            <option value="Train B">Train B</option>
          </Select>

          {/* Sort order */}
          <Select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "date_desc" | "date_asc" | "severity")}
            className="w-36 text-xs"
          >
            <option value="date_desc">Newest First</option>
            <option value="date_asc">Oldest First</option>
            <option value="severity">Highest Severity</option>
          </Select>
        </div>
      </div>

      {/* Incidents Table */}
      <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] overflow-hidden shadow-xs">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[120px]">Incident Code</TableHead>
              <TableHead className="w-[100px]">Severity</TableHead>
              <TableHead>Event Headline & Unit Stage</TableHead>
              <TableHead className="w-[150px]">Breached Telemetry</TableHead>
              <TableHead className="w-[140px]">Triage State</TableHead>
              <TableHead className="w-[140px]">Assigned Engineer</TableHead>
              <TableHead className="text-right w-[110px]">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredIncidents.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-xs text-[#71847E]">
                  No incidents match the selected filter criteria.
                </TableCell>
              </TableRow>
            ) : (
              filteredIncidents.map((inc) => (
                <TableRow key={inc.id} className="group">
                  <TableCell
                    onClick={() => {
                      setSelectedIncident(inc);
                      setSelectedIncidentId(inc.id);
                    }}
                    className="font-mono text-[#174F49] font-bold cursor-pointer hover:underline"
                  >
                    {inc.incidentCode}
                  </TableCell>
                  <TableCell>
                    <SeverityBadge severity={inc.severity} />
                  </TableCell>
                  <TableCell
                    onClick={() => {
                      setSelectedIncident(inc);
                      setSelectedIncidentId(inc.id);
                    }}
                    className="cursor-pointer"
                  >
                    <div className="font-semibold text-[#263B38] group-hover:text-[#174F49] transition-colors">
                      {inc.title}
                    </div>
                    <div className="text-[10px] text-[#71847E] font-mono mt-0.5">
                      Stage: <span className="text-[#263B38]">{inc.stageName}</span> • {inc.train}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-mono text-xs font-bold text-[#D45F5F]">
                      {inc.recordedValue}
                    </div>
                    <div className="text-[10px] text-[#71847E] font-mono">
                      Limit: {inc.thresholdLimit}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-[#EAF2EF] border border-[#B9DED3] text-[#174F49] font-medium">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#38AFA0]" />
                      {inc.status.replace("_", " ")}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs text-[#263B38] font-medium">
                    {inc.assignedEngineer}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="outline"
                      size="xs"
                      onClick={() => {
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
      </div>

      {/* Selected Incident Triage Dossier Drawer */}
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
          size="lg"
          footer={
            <div className="flex w-full items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedIncident(null);
                    router.push("/flight-recorder");
                  }}
                  title="Inspect flight blackbox"
                >
                  <Disc className="h-3.5 w-3.5 mr-1 text-[#38AFA0]" />
                  Blackbox Replay
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedIncident(null);
                    router.push("/investigation");
                  }}
                  title="Investigate causal evidence"
                >
                  <Search className="h-3.5 w-3.5 mr-1 text-[#174F49]" />
                  Causal Analysis
                </Button>
              </div>

              <div className="flex items-center gap-2">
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
          <div className="space-y-4 text-xs">
            {/* Header info pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] p-3 shadow-2xs">
                <span className="text-[10px] text-[#71847E] block uppercase font-mono">Severity</span>
                <span className="font-bold text-[#D45F5F] uppercase font-mono text-sm">{selectedIncident.severity}</span>
              </div>
              <div className="rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] p-3 shadow-2xs">
                <span className="text-[10px] text-[#71847E] block uppercase font-mono">Breach Parameter</span>
                <span className="font-bold text-[#263B38] truncate block text-sm">{selectedIncident.parameterBreached}</span>
              </div>
              <div className="rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] p-3 shadow-2xs">
                <span className="text-[10px] text-[#71847E] block uppercase font-mono">Recorded Level</span>
                <span className="font-bold text-[#D45F5F] font-mono text-sm">{selectedIncident.recordedValue}</span>
              </div>
              <div className="rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] p-3 shadow-2xs">
                <span className="text-[10px] text-[#71847E] block uppercase font-mono">DoE Statutory Standard</span>
                <span className="font-bold text-[#263B38] font-mono text-sm">{selectedIncident.thresholdLimit}</span>
              </div>
            </div>

            {/* Status & Assignment Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] shadow-2xs">
              <div>
                <span className="text-[10px] font-mono text-[#71847E] uppercase block">Assigned Engineer:</span>
                <span className="font-semibold text-[#174F49] text-xs">{selectedIncident.assignedEngineer}</span>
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
                  <span className="bg-[#EDF7F2] text-[#27845F] border border-[#C5E6D6] px-2.5 py-1 rounded text-[10px] font-mono font-bold">
                    ✓ Containment Measures Active
                  </span>
                )}
                {selectedIncident.retestStatus && (
                  <span className="bg-[#EFF6FA] text-[#438BB5] border border-[#BFDCED] px-2 py-0.5 rounded text-[10px] font-mono">
                    Retest: {selectedIncident.retestStatus.toUpperCase()}
                  </span>
                )}
              </div>
            </div>

            {/* Active Containment Protocol */}
            <div className="rounded-xl border border-[#BFDCED] bg-[#EFF6FA]/60 p-4 shadow-2xs">
              <div className="flex items-center gap-2 text-[#438BB5] font-bold uppercase text-[11px] mb-1">
                <ShieldAlert className="h-4 w-4" />
                <span>Active Containment Measures:</span>
              </div>
              <p className="text-[#263B38] text-xs font-sans leading-relaxed">
                {selectedIncident.containmentAction}
              </p>
            </div>

            {/* Audit History Log */}
            <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-4 shadow-2xs">
              <div className="flex items-center gap-2 text-[#174F49] font-bold uppercase text-[10px] font-mono mb-2.5">
                <History className="h-3.5 w-3.5 text-[#38AFA0]" />
                <span>Operational Audit Timeline</span>
              </div>
              <div className="space-y-2 font-mono text-[11px]">
                {selectedIncident.history?.map((h, i) => (
                  <div key={i} className="flex justify-between border-b border-[#E1EAE6]/60 pb-1.5">
                    <span className="text-[#263B38]">{h.action}</span>
                    <span className="text-[#71847E] text-[10px] shrink-0 ml-2">{h.timestamp}</span>
                  </div>
                ))}
              </div>
            </div>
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
        <form onSubmit={handleCreateSubmit} className="space-y-3 text-xs">
          <div>
            <label className="text-[11px] font-medium text-[#263B38] block mb-1">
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
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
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
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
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
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
                Initial Severity
              </label>
              <Select value={newSeverity} onChange={(e) => setNewSeverity(e.target.value as IncidentSeverity)}>
                <option value="critical">Critical P1 (Immediate Threat)</option>
                <option value="warning">Warning P2 (Threshold Drift)</option>
                <option value="info">Advisory P3 (Maintenance)</option>
              </Select>
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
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
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
                Recorded Exceedance Value
              </label>
              <Input
                value={newRecordedValue}
                onChange={(e) => setNewRecordedValue(e.target.value)}
                placeholder="e.g. 1.45 mg/L"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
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
            <label className="text-[11px] font-medium text-[#263B38] block mb-1">
              Immediate Containment Actions Taken
            </label>
            <Input
              value={newContainment}
              onChange={(e) => setNewContainment(e.target.value)}
              placeholder="e.g. Standby blower engaged; throttled influent hydraulic valve."
            />
          </div>

          <div>
            <label className="text-[11px] font-medium text-[#263B38] block mb-1">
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
