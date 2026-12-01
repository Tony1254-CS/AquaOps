"use client";

import * as React from "react";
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

  const [activeTab, setActiveTab] = React.useState<"sensors" | "wet_lab" | "datasets" | "evidence_gate">(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get("tab");
      if (tab === "evidence_gate" || tab === "sensors" || tab === "wet_lab" || tab === "datasets") {
        return tab;
      }
    }
    return "sensors";
  });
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E1EAE6] pb-4">
        <div>
          <h1 className="text-base font-bold uppercase tracking-wide text-[#174F49] flex items-center gap-2">
            <Database className="h-5 w-5 text-[#38AFA0]" />
            Data Studio & Telemetry Register
          </h1>
          <p className="mt-1 text-xs text-[#71847E] font-sans">
            Multi-probe sensor telemetry matrix, optical calibrations, wet-chemistry validation, and dataset imports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleExportCSV}>
            <FileSpreadsheet className="h-3.5 w-3.5 mr-1 text-[#71847E]" />
            Export CSV
          </Button>
          <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
            <Upload className="h-3.5 w-3.5 mr-1 text-[#38AFA0]" />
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
          { id: "sensors", label: "Online Sensor Stream", badge: sensors.length },
          { id: "wet_lab", label: "Wet-Chemistry Bench Logs", badge: `${benchLogs.length} Tests` },
          { id: "datasets", label: "Imported Datasets & Audit Files", badge: `${uploadedDatasets.length} Files` },
          { id: "evidence_gate", label: "Evidence Gate & Plausibility Engine", badge: "Screen 02" },
        ]}
        activeTab={activeTab}
        onChange={(tabId) => setActiveTab(tabId as "sensors" | "wet_lab" | "datasets" | "evidence_gate")}
      />

      {/* Controls Bar */}
      {activeTab !== "evidence_gate" && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#FFFFFF] p-3.5 rounded-xl border border-[#E1EAE6] shadow-xs">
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
                <span className="text-[11px] text-[#71847E] font-mono whitespace-nowrap hidden md:inline">
                  Showing {filteredSensors.length} active transmitters
                </span>
                <Select
                  value={stageFilter}
                  onChange={(e) => setStageFilter(e.target.value)}
                  className="w-full sm:w-44 text-xs"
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
              <span className="text-[11px] text-[#71847E] font-mono">
                {filteredLogs.length} Laboratory Titrations on Record
              </span>
            )}

            {activeTab === "datasets" && (
              <span className="text-[11px] text-[#71847E] font-mono">
                {filteredDatasets.length} Verified Composite Archives
              </span>
            )}
          </div>
        </div>
      )}

      {/* TAB 1: Online Sensor Matrix */}
      {activeTab === "sensors" && (
        <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] overflow-x-auto shadow-xs">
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
                  <TableCell colSpan={9} className="text-center py-8 text-xs text-[#71847E]">
                    No online transmitters found matching current filter.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedSensors.map((row) => (
                  <TableRow
                    key={row.tag}
                    className="hover:bg-[#F6F9F8] cursor-pointer transition-colors"
                    onClick={() => setSelectedSensor(row)}
                  >
                    <TableCell className="font-mono text-[#174F49] font-bold whitespace-nowrap">
                      {row.tag}
                    </TableCell>
                    <TableCell className="font-semibold text-xs text-[#263B38] max-w-[220px] truncate" title={row.parameter}>
                      {row.parameter}
                    </TableCell>
                    <TableCell className="text-[#71847E] text-xs max-w-[180px] truncate" title={row.location}>
                      {row.location}
                    </TableCell>
                    <TableCell className="font-mono text-xs font-bold text-[#263B38] whitespace-nowrap">
                      {row.currentValue}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#71847E] whitespace-nowrap">
                      {row.targetStandard}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {row.driftStatus === "calibrated" ? (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono bg-[#EDF7F2] text-[#27845F] border border-[#C5E6D6] font-medium">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#27845F]" />
                          Calibrated
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono bg-[#FEF9EE] text-[#D69A36] border border-[#F6E2B3] font-medium">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#D69A36]" />
                          Minor Drift
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-[11px] text-[#71847E] whitespace-nowrap">
                      {row.signalType}
                    </TableCell>
                    <TableCell className="font-mono text-[11px] text-[#71847E] whitespace-nowrap">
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
        <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] overflow-x-auto shadow-xs">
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
                  <TableCell colSpan={10} className="text-center py-8 text-xs text-[#71847E]">
                    No wet-lab verification records found.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedBenchLogs.map((log) => (
                  <TableRow
                    key={log.id}
                    className="hover:bg-[#F6F9F8] cursor-pointer transition-colors"
                    onClick={() => setSelectedBenchLog(log)}
                  >
                    <TableCell className="font-mono text-[11px] text-[#71847E] whitespace-nowrap">
                      {log.testDate}
                    </TableCell>
                    <TableCell className="font-mono text-xs font-bold text-[#174F49] whitespace-nowrap">
                      {log.sensorTag}
                    </TableCell>
                    <TableCell className="font-medium text-xs text-[#263B38] max-w-[180px] truncate" title={log.parameter}>
                      {log.parameter}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#71847E] whitespace-nowrap">
                      {log.onlineValue} {log.unit}
                    </TableCell>
                    <TableCell className="font-mono text-xs font-bold text-[#263B38] whitespace-nowrap">
                      {log.labValue} {log.unit}
                    </TableCell>
                    <TableCell className="font-mono text-xs font-semibold whitespace-nowrap">
                      <span className={log.driftDelta > 0 ? "text-[#D69A36]" : "text-[#27845F]"}>
                        {log.driftDelta > 0 ? `+${log.driftDelta}` : log.driftDelta} {log.unit}
                      </span>
                    </TableCell>
                    <TableCell className="text-[11px] text-[#71847E] max-w-[220px] truncate" title={log.method}>
                      {log.method}
                    </TableCell>
                    <TableCell className="text-xs text-[#263B38] max-w-[160px] truncate whitespace-nowrap" title={log.chemist}>
                      {log.chemist}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[#27845F] bg-[#EDF7F2] border border-[#C5E6D6] px-2 py-0.5 rounded">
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
                className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-4 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-[#38AFA0]" />
                      <span className="text-xs font-bold text-[#263B38] font-mono">
                        {ds.filename}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded border uppercase font-medium ${
                        ds.status === "breach_detected"
                          ? "bg-[#FDF2F2] text-[#D45F5F] border-[#FAD2D2]"
                          : "bg-[#EDF7F2] text-[#27845F] border-[#C5E6D6]"
                      }`}
                    >
                      {ds.status === "breach_detected" ? "Breach Detected" : "Compliant"}
                    </span>
                  </div>

                  <p className="text-xs text-[#71847E] font-sans">
                    {ds.breachSummary}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {ds.parametersDetected.map((p) => (
                      <span
                        key={p}
                        className="bg-[#F6F9F8] border border-[#E1EAE6] text-[#174F49] px-2 py-0.5 rounded text-[10px] font-mono"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#E1EAE6] flex items-center justify-between text-xs font-mono text-[#71847E]">
                  <span>Uploaded: {ds.uploadedAt} ({ds.rowCount} rows)</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleExportCSV()}
                      className="p-1 hover:text-[#174F49]"
                      title="Download Dataset"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => deleteDataset(ds.id)}
                      className="p-1 hover:text-[#D45F5F]"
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
        <form onSubmit={handleSaveVerification} className="space-y-3 text-xs">
          <div>
            <label className="text-[11px] font-medium text-[#263B38] block mb-1">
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
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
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
              <label className="text-[11px] font-medium text-[#263B38] block mb-1">
                Unit of Measure
              </label>
              <Input defaultValue={selectedTag.includes("101") || selectedTag.includes("603") ? "pH" : "mg/L"} disabled />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-medium text-[#263B38] block mb-1">
              Lab Method / Standard Reference
            </label>
            <Input
              value={labMethod}
              onChange={(e) => setLabMethod(e.target.value)}
              placeholder="e.g. Standard Methods 5220 D"
            />
          </div>

          <div>
            <label className="text-[11px] font-medium text-[#263B38] block mb-1">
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
        <div className="space-y-3 text-xs">
          <div className="rounded-lg border border-[#E1EAE6] bg-[#F6F9F8] p-3 space-y-2">
            <div className="flex justify-between font-mono text-[11px]">
              <span className="text-[#71847E]">Filename:</span>
              <span className="font-bold text-[#174F49]">{uploadedFileName}</span>
            </div>
            <div className="flex justify-between font-mono text-[11px]">
              <span className="text-[#71847E]">Parsed Records:</span>
              <span className="font-bold text-[#263B38]">{parsedRowCount} Rows</span>
            </div>
            <div className="flex justify-between font-mono text-[11px]">
              <span className="text-[#71847E]">Compliance State:</span>
              <span className={`font-bold ${detectedBreach ? "text-[#D45F5F]" : "text-[#27845F]"}`}>
                {detectedBreach ? "Exceedances Detected" : "100% Compliant"}
              </span>
            </div>
          </div>

          {detectedBreach && (
            <div className="rounded-lg border border-[#F5C2C2] bg-[#FDF2F2] p-3 text-xs text-[#D45F5F] flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Statutory Threshold Breach in File</span>
                <span className="text-[11px] text-[#263B38]">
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
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] p-3 shadow-2xs">
                <span className="text-[10px] uppercase font-mono text-[#71847E] block">Live Telemetry</span>
                <span className="font-bold text-[#174F49] text-lg mt-0.5 block font-mono">
                  {selectedSensor.currentValue}
                </span>
                <span className="text-[10px] text-[#71847E] font-mono mt-0.5 block">
                  Target: {selectedSensor.targetStandard}
                </span>
              </div>

              <div className="rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] p-3 shadow-2xs">
                <span className="text-[10px] uppercase font-mono text-[#71847E] block">Interface</span>
                <span className="font-bold text-[#263B38] text-sm mt-0.5 block font-mono">
                  {selectedSensor.signalType}
                </span>
                <span className="text-[10px] text-[#71847E] font-mono mt-0.5 block">
                  Modbus Slave Address 0x08
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-4 shadow-2xs space-y-2">
              <span className="text-[10px] uppercase font-mono text-[#71847E] block font-semibold">
                Calibration & Quality Assurance
              </span>
              <div className="flex justify-between border-b border-[#E1EAE6]/60 pb-1.5 font-mono text-[11px]">
                <span className="text-[#71847E]">Last Buffer Calibrated:</span>
                <span className="font-bold text-[#263B38]">{selectedSensor.lastCalibration}</span>
              </div>
              <div className="flex justify-between border-b border-[#E1EAE6]/60 pb-1.5 font-mono text-[11px]">
                <span className="text-[#71847E]">Accuracy Rating:</span>
                <span className="font-bold text-[#27845F]">± 1.2% Full Scale</span>
              </div>
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-[#71847E]">Probe Method:</span>
                <span className="text-[#263B38]">Optical / Electrochemical</span>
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
              <span className="text-[10px] font-mono text-[#71847E]">
                Certified by Department of Environment (DoE) Standard Protocol
              </span>
              <Button variant="secondary" size="sm" onClick={() => setSelectedBenchLog(null)}>
                Close
              </Button>
            </div>
          }
        >
          <div className="space-y-4 text-xs">
            {/* Value comparison 2-column cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] p-3.5 shadow-2xs">
                <span className="text-[10px] uppercase font-mono text-[#71847E] block mb-1">
                  Online SCADA Probe Readout
                </span>
                <span className="text-xl font-bold font-mono text-[#263B38]">
                  {selectedBenchLog.onlineValue} {selectedBenchLog.unit}
                </span>
                <span className="text-[10px] text-[#71847E] font-mono block mt-0.5">
                  Automated continuous telemetry
                </span>
              </div>

              <div className="rounded-xl border border-[#C5E6D6] bg-[#EDF7F2]/60 p-3.5 shadow-2xs">
                <span className="text-[10px] uppercase font-mono text-[#27845F] block mb-1">
                  Certified Lab Benchtop Value
                </span>
                <span className="text-xl font-bold font-mono text-[#27845F]">
                  {selectedBenchLog.labValue} {selectedBenchLog.unit}
                </span>
                <span className="text-[10px] text-[#27845F] font-mono block mt-0.5 font-semibold">
                  Wet-chemistry verified
                </span>
              </div>
            </div>

            {/* Drift Variance Analysis Card */}
            <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-4 shadow-2xs space-y-3 font-mono text-xs">
              <div className="flex justify-between items-center border-b border-[#E1EAE6] pb-2">
                <span className="text-[#71847E]">Probe Drift Delta:</span>
                <span className="font-bold text-sm text-[#174F49]">
                  {selectedBenchLog.driftDelta > 0 ? `+${selectedBenchLog.driftDelta}` : selectedBenchLog.driftDelta} {selectedBenchLog.unit}
                </span>
              </div>
              <div className="flex justify-between items-center border-b border-[#E1EAE6] pb-2">
                <span className="text-[#71847E]">Standard Method Reference:</span>
                <span className="font-medium text-[#263B38] text-[11px] text-right">
                  {selectedBenchLog.method}
                </span>
              </div>
              <div className="flex justify-between items-center border-b border-[#E1EAE6] pb-2">
                <span className="text-[#71847E]">Verified Lead Chemist:</span>
                <span className="font-bold text-[#174F49]">
                  {selectedBenchLog.chemist}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#71847E]">Verification Timestamp:</span>
                <span className="text-[#263B38]">{selectedBenchLog.testDate} BST</span>
              </div>
            </div>
          </div>
        </Drawer>
      )}
    </div>
  );
}
