"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input, SearchInput, Select } from "@/components/ui/input";
import { Tabs } from "@/components/ui/tabs";
import { Modal } from "@/components/ui/modal";
import { Drawer } from "@/components/ui/drawer";
import { Pagination } from "@/components/ui/pagination";
import { SensorRow, BenchLog } from "@/types";
import { EvidenceGateView } from "@/components/data-studio/evidence-gate-view";
import {
  Database,
  Plus,
  FileSpreadsheet,
  Upload,
  Trash2,
  Download,
  AlertTriangle,
  CheckCircle2,
  FileText,
} from "lucide-react";
import { useAppStore } from "@/lib/store/app-store";

type DataTab = "sensors" | "wet_lab" | "datasets" | "evidence_gate";

export default function DataStudioPage() {
  const {
    sensors,
    benchLogs,
    uploadedDatasets,
    logLabVerification,
    importDataset,
    deleteDataset,
    addToast,
  } = useAppStore();

  const searchParams = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const queryTab: DataTab = requestedTab === "sensors" || requestedTab === "wet_lab" || requestedTab === "datasets" ? requestedTab : "evidence_gate";
  const [tabSelection, setTabSelection] = React.useState({ request: requestedTab, value: queryTab });
  const activeTab = tabSelection.request === requestedTab ? tabSelection.value : queryTab;
  const setActiveTab = (value: DataTab) => setTabSelection({ request: requestedTab, value });
  const [searchQuery, setSearchQuery] = React.useState("");
  const [stageFilter, setStageFilter] = React.useState("all");

  // Modal states
  const [isVerificationOpen, setIsVerificationOpen] = React.useState(false);
  const [isUploadOpen, setIsUploadOpen] = React.useState(false);
  const [selectedSensor, setSelectedSensor] = React.useState<SensorRow | null>(null);
  const [selectedBenchLog, setSelectedBenchLog] = React.useState<BenchLog | null>(null);

  // Pagination states
  const [sensorPage, setSensorPage] = React.useState(1);
  const [sensorPageSize, setSensorPageSize] = React.useState(8);
  const [benchPage, setBenchPage] = React.useState(1);
  const [benchPageSize, setBenchPageSize] = React.useState(8);

  // Verification Form State
  const [selectedTag, setSelectedTag] = React.useState("AIT-601");
  const [labValue, setLabValue] = React.useState("185.0");
  const [labMethod, setLabMethod] = React.useState("Standard Methods 5220 D (Closed Reflux Titrimetric)");
  const [chemist, setChemist] = React.useState("Tariqul Islam (Lead Chemist)");

  // Upload Form State
  const [uploadedFileName, setUploadedFileName] = React.useState("");
  const [parsedRowCount, setParsedRowCount] = React.useState(0);
  const [detectedBreach, setDetectedBreach] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Filter Sensors
  const filteredSensors = React.useMemo(() => {
    return sensors.filter((s) => {
      const matchesSearch =
        s.parameter.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.tag.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.location.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStage = stageFilter === "all" || s.stageId === stageFilter;
      return matchesSearch && matchesStage;
    });
  }, [sensors, searchQuery, stageFilter]);

  const safeSensorPage = Math.min(sensorPage, Math.max(1, Math.ceil(filteredSensors.length / sensorPageSize)));

  const paginatedSensors = React.useMemo(() => {
    const start = (safeSensorPage - 1) * sensorPageSize;
    return filteredSensors.slice(start, start + sensorPageSize);
  }, [filteredSensors, safeSensorPage, sensorPageSize]);

  // Filter Bench Logs
  const filteredLogs = React.useMemo(() => {
    return benchLogs.filter((log) => {
      return (
        log.parameter.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.sensorTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.chemist.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });
  }, [benchLogs, searchQuery]);

  const safeBenchPage = Math.min(benchPage, Math.max(1, Math.ceil(filteredLogs.length / benchPageSize)));

  const paginatedBenchLogs = React.useMemo(() => {
    const start = (safeBenchPage - 1) * benchPageSize;
    return filteredLogs.slice(start, start + benchPageSize);
  }, [filteredLogs, safeBenchPage, benchPageSize]);

  // Filter Datasets
  const filteredDatasets = uploadedDatasets.filter((ds) => {
    return ds.filename.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Export CSV handler
  const handleExportCSV = () => {
    let headers = "";
    let rows = "";
    let filename = "";

    if (activeTab === "sensors") {
      headers = "Tag,Parameter,Location,CurrentValue,TargetStandard,DriftStatus,LastCalibration,SignalType\n";
      rows = filteredSensors
        .map((s) => `${s.tag},"${s.parameter}","${s.location}","${s.currentValue}","${s.targetStandard}",${s.driftStatus},${s.lastCalibration},"${s.signalType}"`)
        .join("\n");
      filename = `ETP_Sensor_Matrix_${new Date().toISOString().split("T")[0]}.csv`;
    } else if (activeTab === "wet_lab") {
      headers = "Date,SensorTag,Parameter,OnlineValue,LabValue,Unit,DriftDelta,Method,Chemist,Status\n";
      rows = filteredLogs
        .map((l) => `"${l.testDate}",${l.sensorTag},"${l.parameter}",${l.onlineValue},${l.labValue},${l.unit},${l.driftDelta},"${l.method}","${l.chemist}",${l.status}`)
        .join("\n");
      filename = `Wet_Chemistry_Bench_Logs_${new Date().toISOString().split("T")[0]}.csv`;
    } else {
      headers = "ID,Filename,UploadedAt,RowCount,Status,Parameters\n";
      rows = filteredDatasets
        .map((d) => `${d.id},"${d.filename}","${d.uploadedAt}",${d.rowCount},${d.status},"${d.parametersDetected.join(";")}"`)
        .join("\n");
      filename = `Uploaded_Datasets_Log_${new Date().toISOString().split("T")[0]}.csv`;
    }

    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);

    addToast({
      title: "CSV Export Complete",
      description: `Downloaded ${filename} successfully.`,
      type: "success",
    });
  };

  // Submit Lab Verification
  const handleSaveVerification = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(labValue);
    if (isNaN(val) || val <= 0) {
      addToast({
        title: "Invalid Value",
        description: "Please enter a valid positive numeric laboratory reading.",
        type: "error",
      });
      return;
    }

    const targetSensor = sensors.find((s) => s.tag === selectedTag);
    const unit = targetSensor?.parameter.includes("pH") ? "pH" : "mg/L";

    logLabVerification({
      sensorTag: selectedTag,
      labValue: val,
      unit,
      method: labMethod,
      chemist,
    });

    setIsVerificationOpen(false);
  };

  // Handle File Input Selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFileName(file.name);
    // Parse / simulate CSV records
    const simulatedRows = Math.floor(Math.random() * 200) + 100;
    setParsedRowCount(simulatedRows);
    const hasBreach = file.name.toLowerCase().includes("shift") || file.name.toLowerCase().includes("breach");
    setDetectedBreach(hasBreach);
    setIsUploadOpen(true);
  };

  // Confirm Dataset Import
  const handleConfirmImport = () => {
    importDataset({
      filename: uploadedFileName || `Dataset_Import_${Date.now()}.csv`,
      rowCount: parsedRowCount,
      status: detectedBreach ? "breach_detected" : "compliant",
      parametersDetected: ["COD", "TSS", "pH", "DO", "FlowRate"],
      breachSummary: detectedBreach ? "COD spike detected exceeding 200 mg/L statutory threshold." : "All parameters within Bangladesh DoE ECR 2023 limits.",
      records: [
        { timestamp: "08:00", cod: 165, tss: 64, ph: 7.4, do: 2.5, flowRate: 160, breachFlag: false },
        { timestamp: "10:00", cod: detectedBreach ? 208 : 178, tss: 70, ph: 7.6, do: detectedBreach ? 1.4 : 2.2, flowRate: 175, breachFlag: detectedBreach },
      ],
    });

    setIsUploadOpen(false);
    setActiveTab("datasets");
  };

  return (
    <div className="space-y-6">
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.xlsx,.xls,.json"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Header */}
      <div className="workspace-page-heading">
        <div>
          <h1 className="text-base font-bold uppercase tracking-wide text-[var(--workspace-ink)] flex items-center gap-2">
            <Database className="h-5 w-5 text-[var(--workspace-accent)]" />
            Data studio
          </h1>
          <p className="mt-1 text-sm text-[var(--workspace-muted)] font-sans">
            Review source records, validate observations and keep every comparison traceable.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleExportCSV}>
            <FileSpreadsheet className="h-3.5 w-3.5 mr-1 text-[var(--workspace-muted)]" />
            Export CSV
          </Button>
          <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
            <Upload className="h-3.5 w-3.5 mr-1 text-[var(--workspace-accent)]" />
            Upload Dataset
          </Button>
          <Button variant="primary" size="sm" onClick={() => setIsVerificationOpen(true)}>
            <Plus className="h-3.5 w-3.5 mr-1" />
            Log Lab Verification
          </Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <Tabs
        tabs={[
          { id: "sensors", label: "Sensor scenarios", badge: sensors.length },
          { id: "wet_lab", label: "Lab records", badge: `${benchLogs.length} Tests` },
          { id: "datasets", label: "Datasets & files", badge: `${uploadedDatasets.length} Files` },
          { id: "evidence_gate", label: "Evidence gate", badge: "Checks" },
        ]}
        activeTab={activeTab}
        onChange={(tabId) => setActiveTab(tabId as "sensors" | "wet_lab" | "datasets" | "evidence_gate")}
      />

      {/* Controls Bar */}
      {activeTab !== "evidence_gate" && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[var(--workspace-surface)] p-3.5 rounded-xl border border-[var(--workspace-border)] shadow-xs">
          <div className="w-full sm:w-72">
            <SearchInput
              placeholder={
                activeTab === "sensors"
                  ? "Filter tag (e.g. AIT-601, DO, pH)..."
                  : activeTab === "wet_lab"
                  ? "Search bench test, method, chemist..."
                  : "Search dataset filename..."
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {activeTab === "sensors" && (
              <>
                <span className="text-[12px] text-[var(--workspace-muted)] font-mono whitespace-nowrap hidden md:inline">
                  Showing {filteredSensors.length} active transmitters
                </span>
                <Select
                  value={stageFilter}
                  onChange={(e) => setStageFilter(e.target.value)}
                  className="w-full sm:w-44 text-sm"
                >
                  <option value="all">All Treatment Stages</option>
                  <option value="stage-01">Stage 01: Equalization</option>
                  <option value="stage-02">Stage 02: Coagulation</option>
                  <option value="stage-03">Stage 03: Primary Lamella</option>
                  <option value="stage-04">Stage 04: Aeration Basins</option>
                  <option value="stage-05">Stage 05: Secondary Clarifier</option>
                  <option value="stage-06">Stage 06: Tertiary Outfall</option>
                </Select>
              </>
            )}

            {activeTab === "wet_lab" && (
              <span className="text-[12px] text-[var(--workspace-muted)] font-mono">
                {filteredLogs.length} Laboratory Titrations on Record
              </span>
            )}

            {activeTab === "datasets" && (
              <span className="text-[12px] text-[var(--workspace-muted)] font-mono">
                {filteredDatasets.length} Verified Composite Archives
              </span>
            )}
          </div>
        </div>
      )}

      {/* TAB 1: Online Sensor Matrix */}
      {activeTab === "sensors" && (
        <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] overflow-x-auto shadow-xs">
          <Table className="min-w-[960px]">
            <TableHeader>
              <TableRow>
                <TableHead className="w-[110px] whitespace-nowrap">Tag ID</TableHead>
                <TableHead className="min-w-[200px]">Parameter & Transmitter</TableHead>
                <TableHead className="min-w-[160px]">Location Unit</TableHead>
                <TableHead className="w-[130px] whitespace-nowrap">Current Readout</TableHead>
                <TableHead className="w-[120px] whitespace-nowrap">Target Bounds</TableHead>
                <TableHead className="w-[140px] whitespace-nowrap">Calibration Health</TableHead>
                <TableHead className="w-[150px] whitespace-nowrap">Signal Interface</TableHead>
                <TableHead className="w-[120px] whitespace-nowrap">Last Calibrated</TableHead>
                <TableHead className="text-right w-[110px] whitespace-nowrap">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSensors.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-sm text-[var(--workspace-muted)]">
                    No online transmitters found matching current filter.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedSensors.map((row) => (
                  <TableRow
                    key={row.tag}
                    className="hover:bg-[var(--workspace-canvas)] cursor-pointer transition-colors"
                    onClick={() => setSelectedSensor(row)}
                  >
                    <TableCell className="font-mono text-[var(--workspace-ink)] font-bold whitespace-nowrap">
                      {row.tag}
                    </TableCell>
                    <TableCell className="font-semibold text-sm text-[var(--workspace-text)] max-w-[220px] truncate" title={row.parameter}>
                      {row.parameter}
                    </TableCell>
                    <TableCell className="text-[var(--workspace-muted)] text-sm max-w-[180px] truncate" title={row.location}>
                      {row.location}
                    </TableCell>
                    <TableCell className="font-mono text-sm font-bold text-[var(--workspace-text)] whitespace-nowrap">
                      {row.currentValue}
                    </TableCell>
                    <TableCell className="font-mono text-sm text-[var(--workspace-muted)] whitespace-nowrap">
                      {row.targetStandard}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {row.driftStatus === "calibrated" ? (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[12px] font-mono bg-[var(--workspace-soft)] text-[var(--workspace-success)] border border-[#C5E6D6] font-medium">
                          <span className="h-1.5 w-1.5 rounded-full bg-[var(--workspace-success)]" />
                          Calibrated
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[12px] font-mono bg-[#FEF9EE] text-[var(--workspace-warning)] border border-[#F6E2B3] font-medium">
                          <span className="h-1.5 w-1.5 rounded-full bg-[var(--workspace-warning)]" />
                          Minor Drift
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-[12px] text-[var(--workspace-muted)] whitespace-nowrap">
                      {row.signalType}
                    </TableCell>
                    <TableCell className="font-mono text-[12px] text-[var(--workspace-muted)] whitespace-nowrap">
                      {row.lastCalibration}
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap">
                      <Button
                        variant="outline"
                        size="xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedSensor(row);
                        }}
                      >
                        Inspect Probe
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          <Pagination
            currentPage={safeSensorPage}
            totalItems={filteredSensors.length}
            pageSize={sensorPageSize}
            onPageChange={setSensorPage}
            onPageSizeChange={setSensorPageSize}
            pageSizeOptions={[6, 8, 12, 24]}
            itemLabel="transmitters"
          />
        </div>
      )}

      {/* TAB 2: Wet-Chemistry Bench Logs */}
      {activeTab === "wet_lab" && (
        <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] overflow-x-auto shadow-xs">
          <Table className="min-w-[1050px]">
            <TableHeader>
              <TableRow>
                <TableHead className="w-[140px] whitespace-nowrap">Test Timestamp</TableHead>
                <TableHead className="w-[110px] whitespace-nowrap">Sensor Tag</TableHead>
                <TableHead className="min-w-[180px]">Chemical Parameter</TableHead>
                <TableHead className="w-[120px] whitespace-nowrap">Online Readout</TableHead>
                <TableHead className="w-[120px] whitespace-nowrap">Lab Bench Value</TableHead>
                <TableHead className="w-[110px] whitespace-nowrap">Drift Delta</TableHead>
                <TableHead className="min-w-[200px]">Standard Reference Method</TableHead>
                <TableHead className="w-[140px] whitespace-nowrap">Analyst / Chemist</TableHead>
                <TableHead className="w-[110px] whitespace-nowrap">Status</TableHead>
                <TableHead className="text-right w-[110px] whitespace-nowrap">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-8 text-sm text-[var(--workspace-muted)]">
                    No wet-lab verification records found.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedBenchLogs.map((log) => (
                  <TableRow
                    key={log.id}
                    className="hover:bg-[var(--workspace-canvas)] cursor-pointer transition-colors"
                    onClick={() => setSelectedBenchLog(log)}
                  >
                    <TableCell className="font-mono text-[12px] text-[var(--workspace-muted)] whitespace-nowrap">
                      {log.testDate}
                    </TableCell>
                    <TableCell className="font-mono text-sm font-bold text-[var(--workspace-ink)] whitespace-nowrap">
                      {log.sensorTag}
                    </TableCell>
                    <TableCell className="font-medium text-sm text-[var(--workspace-text)] max-w-[180px] truncate" title={log.parameter}>
                      {log.parameter}
                    </TableCell>
                    <TableCell className="font-mono text-sm text-[var(--workspace-muted)] whitespace-nowrap">
                      {log.onlineValue} {log.unit}
                    </TableCell>
                    <TableCell className="font-mono text-sm font-bold text-[var(--workspace-text)] whitespace-nowrap">
                      {log.labValue} {log.unit}
                    </TableCell>
                    <TableCell className="font-mono text-sm font-semibold whitespace-nowrap">
                      <span className={log.driftDelta > 0 ? "text-[var(--workspace-warning)]" : "text-[var(--workspace-success)]"}>
                        {log.driftDelta > 0 ? `+${log.driftDelta}` : log.driftDelta} {log.unit}
                      </span>
                    </TableCell>
                    <TableCell className="text-[12px] text-[var(--workspace-muted)] max-w-[220px] truncate" title={log.method}>
                      {log.method}
                    </TableCell>
                    <TableCell className="text-sm text-[var(--workspace-text)] max-w-[160px] truncate whitespace-nowrap" title={log.chemist}>
                      {log.chemist}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-[12px] font-mono text-[var(--workspace-success)] bg-[var(--workspace-soft)] border border-[#C5E6D6] px-2 py-0.5 rounded">
                        <CheckCircle2 className="h-3 w-3" /> Verified
                      </span>
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap">
                      <Button
                        variant="outline"
                        size="xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedBenchLog(log);
                        }}
                      >
                        Inspect Dossier
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          <Pagination
            currentPage={safeBenchPage}
            totalItems={filteredLogs.length}
            pageSize={benchPageSize}
            onPageChange={setBenchPage}
            onPageSizeChange={setBenchPageSize}
            pageSizeOptions={[5, 8, 15]}
            itemLabel="lab records"
          />
        </div>
      )}

      {/* TAB 3: Uploaded Datasets & Audit Files */}
      {activeTab === "datasets" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredDatasets.map((ds) => (
              <div
                key={ds.id}
                className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-4 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-[var(--workspace-accent)]" />
                      <span className="text-sm font-bold text-[var(--workspace-text)] font-mono">
                        {ds.filename}
                      </span>
                    </div>
                    <span
                      className={`text-[12px] font-mono px-2 py-0.5 rounded border uppercase font-medium ${
                        ds.status === "breach_detected"
                          ? "bg-[#FDF2F2] text-[var(--workspace-danger)] border-[#FAD2D2]"
                          : "bg-[var(--workspace-soft)] text-[var(--workspace-success)] border-[#C5E6D6]"
                      }`}
                    >
                      {ds.status === "breach_detected" ? "Breach Detected" : "Compliant"}
                    </span>
                  </div>

                  <p className="text-sm text-[var(--workspace-muted)] font-sans">
                    {ds.breachSummary}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {ds.parametersDetected.map((p) => (
                      <span
                        key={p}
                        className="bg-[var(--workspace-canvas)] border border-[var(--workspace-border)] text-[var(--workspace-ink)] px-2 py-0.5 rounded text-[12px] font-mono"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[var(--workspace-border)] flex items-center justify-between text-sm font-mono text-[var(--workspace-muted)]">
                  <span>Uploaded: {ds.uploadedAt} ({ds.rowCount} rows)</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleExportCSV()}
                      className="p-1 hover:text-[var(--workspace-ink)]"
                      title="Download Dataset"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => deleteDataset(ds.id)}
                      className="p-1 hover:text-[var(--workspace-danger)]"
                      title="Delete Dataset"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Evidence Gate & Plausibility Engine (Screen 02 Demo) */}
      {activeTab === "evidence_gate" && <EvidenceGateView />}

      {/* Manual Verification Modal Dialog */}
      <Modal
        isOpen={isVerificationOpen}
        onClose={() => setIsVerificationOpen(false)}
        title="Log Benchtop Wet-Chemistry Verification"
        description="Record verified laboratory titration or spectrophotometer reading to cross-check online probe drift."
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button variant="secondary" size="sm" onClick={() => setIsVerificationOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleSaveVerification}>
              Save & Verify Drift
            </Button>
          </div>
        }
      >
        <form onSubmit={handleSaveVerification} className="space-y-3 text-sm">
          <div>
            <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
              Transmitter Sensor Tag
            </label>
            <Select
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
            >
              {sensors.map((s) => (
                <option key={s.tag} value={s.tag}>
                  {s.tag}: {s.parameter} ({s.location})
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                Lab Bench Value *
              </label>
              <Input
                type="number"
                step="0.01"
                value={labValue}
                onChange={(e) => setLabValue(e.target.value)}
                placeholder="e.g. 185.0"
                required
              />
            </div>
            <div>
              <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
                Unit of Measure
              </label>
              <Input defaultValue={selectedTag.includes("101") || selectedTag.includes("603") ? "pH" : "mg/L"} disabled />
            </div>
          </div>

          <div>
            <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
              Lab Method / Standard Reference
            </label>
            <Input
              value={labMethod}
              onChange={(e) => setLabMethod(e.target.value)}
              placeholder="e.g. Standard Methods 5220 D"
            />
          </div>

          <div>
            <label className="text-[12px] font-medium text-[var(--workspace-text)] block mb-1">
              Chemist / Analyst Signature
            </label>
            <Input
              value={chemist}
              onChange={(e) => setChemist(e.target.value)}
            />
          </div>
        </form>
      </Modal>

      {/* Dataset Upload Preview Modal */}
      <Modal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        title="Dataset Import & Parameter Validation Preview"
        description="Verify detected columns, parameter units, and potential statutory compliance threshold exceedances."
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button variant="secondary" size="sm" onClick={() => setIsUploadOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleConfirmImport}>
              Confirm & Save Dataset
            </Button>
          </div>
        }
      >
        <div className="space-y-3 text-sm">
          <div className="rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-canvas)] p-3 space-y-2">
            <div className="flex justify-between font-mono text-[12px]">
              <span className="text-[var(--workspace-muted)]">Filename:</span>
              <span className="font-bold text-[var(--workspace-ink)]">{uploadedFileName}</span>
            </div>
            <div className="flex justify-between font-mono text-[12px]">
              <span className="text-[var(--workspace-muted)]">Parsed Records:</span>
              <span className="font-bold text-[var(--workspace-text)]">{parsedRowCount} Rows</span>
            </div>
            <div className="flex justify-between font-mono text-[12px]">
              <span className="text-[var(--workspace-muted)]">Compliance State:</span>
              <span className={`font-bold ${detectedBreach ? "text-[var(--workspace-danger)]" : "text-[var(--workspace-success)]"}`}>
                {detectedBreach ? "Exceedances Detected" : "100% Compliant"}
              </span>
            </div>
          </div>

          {detectedBreach && (
            <div className="rounded-lg border border-[#F5C2C2] bg-[#FDF2F2] p-3 text-sm text-[var(--workspace-danger)] flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Statutory Threshold Breach in File</span>
                <span className="text-[12px] text-[var(--workspace-text)]">
                  Rows at 10:00 & 11:00 indicate COD reached 208 mg/L and DO collapsed to 1.4 mg/L. Importing this dataset will flag operational alerts in Command Center.
                </span>
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* Selected Sensor Diagnostics Drawer */}
      {selectedSensor && (
        <Drawer
          isOpen={!!selectedSensor}
          onClose={() => setSelectedSensor(null)}
          title={`Transmitter Diagnostics: ${selectedSensor.tag}`}
          subtitle={`${selectedSensor.parameter} • Installed at ${selectedSensor.location}`}
          badge={{
            label: selectedSensor.driftStatus.replace("_", " ").toUpperCase(),
            variant: selectedSensor.driftStatus === "calibrated" ? "success" : "warning",
          }}
          size="md"
          footer={
            <div className="flex items-center justify-between w-full">
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  const tag = selectedSensor.tag;
                  setSelectedSensor(null);
                  setSelectedTag(tag);
                  setIsVerificationOpen(true);
                }}
              >
                Log Wet-Lab Verification
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setSelectedSensor(null)}>
                Close
              </Button>
            </div>
          }
        >
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-canvas)] p-3 shadow-2xs">
                <span className="text-[12px] uppercase font-mono text-[var(--workspace-muted)] block">Live Telemetry</span>
                <span className="font-bold text-[var(--workspace-ink)] text-lg mt-0.5 block font-mono">
                  {selectedSensor.currentValue}
                </span>
                <span className="text-[12px] text-[var(--workspace-muted)] font-mono mt-0.5 block">
                  Target: {selectedSensor.targetStandard}
                </span>
              </div>

              <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-canvas)] p-3 shadow-2xs">
                <span className="text-[12px] uppercase font-mono text-[var(--workspace-muted)] block">Interface</span>
                <span className="font-bold text-[var(--workspace-text)] text-sm mt-0.5 block font-mono">
                  {selectedSensor.signalType}
                </span>
                <span className="text-[12px] text-[var(--workspace-muted)] font-mono mt-0.5 block">
                  Modbus Slave Address 0x08
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-4 shadow-2xs space-y-2">
              <span className="text-[12px] uppercase font-mono text-[var(--workspace-muted)] block font-semibold">
                Calibration & Quality Assurance
              </span>
              <div className="flex justify-between border-b border-[var(--workspace-border)]/60 pb-1.5 font-mono text-[12px]">
                <span className="text-[var(--workspace-muted)]">Last Buffer Calibrated:</span>
                <span className="font-bold text-[var(--workspace-text)]">{selectedSensor.lastCalibration}</span>
              </div>
              <div className="flex justify-between border-b border-[var(--workspace-border)]/60 pb-1.5 font-mono text-[12px]">
                <span className="text-[var(--workspace-muted)]">Accuracy Rating:</span>
                <span className="font-bold text-[var(--workspace-success)]">± 1.2% Full Scale</span>
              </div>
              <div className="flex justify-between font-mono text-[12px]">
                <span className="text-[var(--workspace-muted)]">Probe Method:</span>
                <span className="text-[var(--workspace-text)]">Optical / Electrochemical</span>
              </div>
            </div>
          </div>
        </Drawer>
      )}

      {/* Selected Wet-Lab Verification Benchmark Certificate Drawer */}
      {selectedBenchLog && (
        <Drawer
          isOpen={!!selectedBenchLog}
          onClose={() => setSelectedBenchLog(null)}
          title={`Wet-Lab Verification: ${selectedBenchLog.sensorTag}`}
          subtitle={`${selectedBenchLog.parameter} • Test Certificate Log #${selectedBenchLog.id}`}
          badge={{
            label: "VERIFIED BENCHMARK",
            variant: "success",
          }}
          size="lg"
          footer={
            <div className="flex items-center justify-between w-full">
              <span className="text-[12px] font-mono text-[var(--workspace-muted)]">
                Certified by Department of Environment (DoE) Standard Protocol
              </span>
              <Button variant="secondary" size="sm" onClick={() => setSelectedBenchLog(null)}>
                Close
              </Button>
            </div>
          }
        >
          <div className="space-y-4 text-sm">
            {/* Value comparison 2-column cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-canvas)] p-3.5 shadow-2xs">
                <span className="text-[12px] uppercase font-mono text-[var(--workspace-muted)] block mb-1">
                  Online SCADA Probe Readout
                </span>
                <span className="text-xl font-bold font-mono text-[var(--workspace-text)]">
                  {selectedBenchLog.onlineValue} {selectedBenchLog.unit}
                </span>
                <span className="text-[12px] text-[var(--workspace-muted)] font-mono block mt-0.5">
                  Automated continuous telemetry
                </span>
              </div>

              <div className="rounded-xl border border-[#C5E6D6] bg-[var(--workspace-soft)]/60 p-3.5 shadow-2xs">
                <span className="text-[12px] uppercase font-mono text-[var(--workspace-success)] block mb-1">
                  Certified Lab Benchtop Value
                </span>
                <span className="text-xl font-bold font-mono text-[var(--workspace-success)]">
                  {selectedBenchLog.labValue} {selectedBenchLog.unit}
                </span>
                <span className="text-[12px] text-[var(--workspace-success)] font-mono block mt-0.5 font-semibold">
                  Wet-chemistry verified
                </span>
              </div>
            </div>

            {/* Drift Variance Analysis Card */}
            <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-4 shadow-2xs space-y-3 font-mono text-sm">
              <div className="flex justify-between items-center border-b border-[var(--workspace-border)] pb-2">
                <span className="text-[var(--workspace-muted)]">Probe Drift Delta:</span>
                <span className="font-bold text-sm text-[var(--workspace-ink)]">
                  {selectedBenchLog.driftDelta > 0 ? `+${selectedBenchLog.driftDelta}` : selectedBenchLog.driftDelta} {selectedBenchLog.unit}
                </span>
              </div>
              <div className="flex justify-between items-center border-b border-[var(--workspace-border)] pb-2">
                <span className="text-[var(--workspace-muted)]">Standard Method Reference:</span>
                <span className="font-medium text-[var(--workspace-text)] text-[12px] text-right">
                  {selectedBenchLog.method}
                </span>
              </div>
              <div className="flex justify-between items-center border-b border-[var(--workspace-border)] pb-2">
                <span className="text-[var(--workspace-muted)]">Verified Lead Chemist:</span>
                <span className="font-bold text-[var(--workspace-ink)]">
                  {selectedBenchLog.chemist}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[var(--workspace-muted)]">Verification Timestamp:</span>
                <span className="text-[var(--workspace-text)]">{selectedBenchLog.testDate} BST</span>
              </div>
            </div>
          </div>
        </Drawer>
      )}
    </div>
  );
}
