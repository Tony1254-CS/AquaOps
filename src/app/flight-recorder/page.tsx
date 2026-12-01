"use client";

import * as React from "react";
import {
  Disc,
  Play,
  Pause,
  RotateCcw,
  Clock,
  FileDown,
  Filter,
  Search,
  Activity,
  Layers,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  SkipBack,
  SkipForward,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { Pagination } from "@/components/ui/pagination";
import { Input, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { TelemetryTrendChart } from "@/components/dashboard/telemetry-trend-chart";
import { HistoricalExplorer } from "@/components/flight-recorder/historical-explorer";
import { useAppStore } from "@/lib/store/app-store";
import { BlackboxEvent } from "@/types";
import { cn } from "@/lib/utils";

export default function FlightRecorderPage() {
  const {
    blackboxEvents,
    telemetry24h,
    incidents,
    selectedIncidentId,
    setSelectedIncidentId,
    addToast,
  } = useAppStore();

  const [activeTab, setActiveTab] = React.useState<"scrubber" | "macro_historical">("scrubber");
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [currentFrameIndex, setCurrentFrameIndex] = React.useState(6); // 11:00 surge peak
  const [playbackSpeed, setPlaybackSpeed] = React.useState<"1x" | "4x" | "16x">("1x");
  const [eventSearch, setEventSearch] = React.useState("");
  const [selectedEventType, setSelectedEventType] = React.useState<string>("ALL");
  const [selectedEventModal, setSelectedEventModal] = React.useState<BlackboxEvent | null>(null);

  // Pagination states
  const [eventPage, setEventPage] = React.useState(1);
  const [eventPageSize, setEventPageSize] = React.useState(6);

  const activeFrames = telemetry24h.length > 0 ? telemetry24h : [];
  const safeFrameIndex = Math.min(Math.max(0, currentFrameIndex), activeFrames.length - 1);
  const currentFrame = activeFrames[safeFrameIndex] || {
    time: "11:00",
    cod: 188.5,
    do: 1.55,
    tss: 68,
    flowRate: 168.4,
  };

  // Synchronize playback timer
  React.useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying && activeFrames.length > 0) {
      const speedMs = playbackSpeed === "1x" ? 1800 : playbackSpeed === "4x" ? 600 : 200;
      timer = setInterval(() => {
        setCurrentFrameIndex((prev) => (prev + 1) % activeFrames.length);
      }, speedMs);
    }
    return () => clearInterval(timer);
  }, [isPlaying, playbackSpeed, activeFrames.length]);

  // Selected incident details
  const focusedIncident = incidents.find((i) => i.id === selectedIncidentId) || incidents[0];

  // Handle focusing an incident
  const handleSelectIncident = (incidentId: string) => {
    setSelectedIncidentId(incidentId);
    const inc = incidents.find((i) => i.id === incidentId);
    if (!inc) return;

    // Find closest frame to incident timestamp if possible
    if (inc.detectedAt.includes("09:") || inc.detectedAt.includes("10:") || inc.detectedAt.includes("11:")) {
      setCurrentFrameIndex(6); // 11:00 peak
    } else if (inc.detectedAt.includes("12:") || inc.detectedAt.includes("13:")) {
      setCurrentFrameIndex(7);
    } else {
      setCurrentFrameIndex(5);
    }

    addToast({
      title: `Scrubber Synced to ${inc.incidentCode}`,
      description: `Aligned flight recorder to ${inc.stageName} event horizon.`,
      type: "info",
    });
  };

  // Jump to specific event timestamp
  const jumpToEvent = (evt: BlackboxEvent) => {
    // Find closest matching telemetry point by time
    const [evtHour] = evt.time.split(":");
    const matchIndex = activeFrames.findIndex((f) => f.time.startsWith(evtHour));
    if (matchIndex !== -1) {
      setCurrentFrameIndex(matchIndex);
    }
    addToast({
      title: "Scrubber Jumped",
      description: `Targeted ${evt.equipmentTag} event at ${evt.time} BST.`,
      type: "info",
    });
  };

  // Export Blackbox Dossier (.aqf file download)
  const handleExportDossier = () => {
    const dossierData = {
      exportVersion: "AquaOps-Blackbox-v1.2",
      exportedAt: new Date().toISOString(),
      plantId: "ETP-BD-GAZ-002",
      focusedIncident: focusedIncident
        ? {
            code: focusedIncident.incidentCode,
            title: focusedIncident.title,
            severity: focusedIncident.severity,
            stage: focusedIncident.stageName,
            status: focusedIncident.status,
            detectedAt: focusedIncident.detectedAt,
          }
        : null,
      telemetrySnapshot: activeFrames,
      highFrequencyEventLog: blackboxEvents,
      regulatoryComplianceSchedule: "Bangladesh ECR 2023 Schedule 12",
    };

    const blob = new Blob([JSON.stringify(dossierData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `AquaOps_${focusedIncident?.incidentCode || "FLIGHT_RECORDER"}_${Date.now()}.aqf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    addToast({
      title: "Blackbox Dossier (.aqf) Exported",
      description: `Synchronized telemetry archive and event logs exported for forensic review.`,
      type: "success",
    });
  };

  // Filter blackbox events
  const filteredEvents = blackboxEvents.filter((evt) => {
    const matchesSearch =
      evt.description.toLowerCase().includes(eventSearch.toLowerCase()) ||
      evt.equipmentTag.toLowerCase().includes(eventSearch.toLowerCase()) ||
      evt.stageName.toLowerCase().includes(eventSearch.toLowerCase());
    const matchesType =
      selectedEventType === "ALL" || evt.eventType === selectedEventType;
    return matchesSearch && matchesType;
  });

  const safeEventPage = Math.min(eventPage, Math.max(1, Math.ceil(filteredEvents.length / eventPageSize)));

  const paginatedEvents = React.useMemo(() => {
    const start = (safeEventPage - 1) * eventPageSize;
    return filteredEvents.slice(start, start + eventPageSize);
  }, [filteredEvents, safeEventPage, eventPageSize]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E1EAE6] pb-4">
        <div>
          <h1 className="text-base font-bold uppercase tracking-wide text-[#174F49] flex items-center gap-2">
            <Disc className={cn("h-5 w-5 text-[#38AFA0]", isPlaying && "animate-spin")} />
            Flight Recorder & Incident Blackbox Replay
          </h1>
          <p className="mt-1 text-xs text-[#71847E] font-sans">
            Continuous high-fidelity telemetry buffer with synchronized retrospective playback for root cause reconstruction.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleExportDossier}>
            <FileDown className="h-3.5 w-3.5 mr-1 text-[#71847E]" />
            Export Blackbox Dossier (.aqf)
          </Button>
        </div>
      </div>

      {/* Mode Navigation Tabs */}
      <div className="flex items-center gap-1 border-b border-[#E1EAE6] overflow-x-auto">
        <button
          onClick={() => setActiveTab("scrubber")}
          className={cn(
            "px-3 sm:px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 whitespace-nowrap shrink-0",
            activeTab === "scrubber"
              ? "border-[#174F49] text-[#174F49] bg-[#EBF7F5]/50 font-semibold"
              : "border-transparent text-[#71847E] hover:text-[#263B38]"
          )}
        >
          <Disc className="h-4 w-4 text-[#38AFA0] shrink-0" />
          24-Hour Blackbox Event Scrubber
        </button>
        <button
          onClick={() => setActiveTab("macro_historical")}
          className={cn(
            "px-3 sm:px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 whitespace-nowrap shrink-0",
            activeTab === "macro_historical"
              ? "border-[#174F49] text-[#174F49] bg-[#EBF7F5]/50 font-semibold"
              : "border-transparent text-[#71847E] hover:text-[#263B38]"
          )}
        >
          <Calendar className="h-4 w-4 text-[#38AFA0] shrink-0" />
          48-Month Macro Historical Explorer
          <Badge variant="neutral" className="bg-[#174F49] text-white border-none text-[9px] px-1.5 py-0 font-mono">
            2022–2025
          </Badge>
        </button>
      </div>

      {activeTab === "macro_historical" ? (
        <HistoricalExplorer />
      ) : (
        <>
          {/* Incident Synchronizer Banner */}
      <div className="rounded-xl border border-[#B9DED3] bg-[#EAF2EF] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div className="h-9 w-9 rounded-lg bg-[#FFFFFF] border border-[#B9DED3] flex items-center justify-center text-[#174F49] shrink-0 shadow-2xs">
            <Activity className="h-5 w-5 text-[#38AFA0]" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] font-mono font-bold text-[#174F49]">
              <span>ACTIVE FORENSIC DOSSIER:</span>
              <span className="text-[#D45F5F] bg-[#FFFFFF] px-2 py-0.5 rounded border border-[#E1EAE6]">
                {focusedIncident?.incidentCode || "INC-2026-1189"}
              </span>
              <span>•</span>
              <span className="text-[#263B38]">{focusedIncident?.stageName}</span>
            </div>
            <p className="text-xs text-[#71847E] mt-0.5 break-words">
              {focusedIncident?.title} — {focusedIncident?.containmentAction || focusedIncident?.rootCauseHypothesis || "Investigation in progress"}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full md:w-auto shrink-0">
          <label className="text-[11px] font-medium text-[#71847E] whitespace-nowrap">
            Focus Incident:
          </label>
          <div className="w-full sm:w-56">
            <Select
              value={selectedIncidentId || focusedIncident?.id || ""}
              onChange={(e) => handleSelectIncident(e.target.value)}
              className="text-xs font-mono py-1.5"
            >
              {incidents.map((inc) => (
                <option key={inc.id} value={inc.id}>
                  {inc.incidentCode} ({inc.severity.toUpperCase()}) - {inc.stageName}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </div>

      {/* Replay Console Bar */}
      <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-4 shadow-xs select-none">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Controls */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentFrameIndex(0)}
              title="Reset to 00:00"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() =>
                setCurrentFrameIndex((prev) => Math.max(0, prev - 1))
              }
              title="Step Backward"
            >
              <SkipBack className="h-4 w-4" />
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsPlaying(!isPlaying)}
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4 mr-1.5" />
                  Pause Replay
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-1.5" />
                  Start Playback
                </>
              )}
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() =>
                setCurrentFrameIndex((prev) =>
                  Math.min(activeFrames.length - 1, prev + 1)
                )
              }
              title="Step Forward"
            >
              <SkipForward className="h-4 w-4" />
            </Button>

            {/* Speed toggle */}
            <div className="flex items-center rounded-lg border border-[#E1EAE6] bg-[#F6F9F8] p-0.5 text-xs font-mono sm:ml-2">
              {(["1x", "4x", "16x"] as const).map((speed) => (
                <button
                  key={speed}
                  onClick={() => setPlaybackSpeed(speed)}
                  className={`px-2 py-0.5 rounded-md font-medium transition-colors ${
                    playbackSpeed === speed
                      ? "bg-[#FFFFFF] text-[#174F49] shadow-xs font-semibold"
                      : "text-[#71847E] hover:text-[#263B38]"
                  }`}
                >
                  {speed}
                </button>
              ))}
            </div>
          </div>

          {/* Current Frame Readout */}
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-2 bg-[#F6F9F8] px-3.5 py-1.5 rounded-lg border border-[#E1EAE6]">
              <Clock className="h-3.5 w-3.5 text-[#38AFA0]" />
              <span className="text-[#71847E]">Scrubber Timestamp:</span>
              <span className="font-mono text-[#174F49] font-bold">
                {currentFrame.time} BST (Frame {safeFrameIndex + 1}/{activeFrames.length})
              </span>
            </div>
          </div>
        </div>

        {/* Timeline Slider */}
        <div className="mt-4 pt-3 border-t border-[#E1EAE6]">
          <input
            type="range"
            min="0"
            max={Math.max(0, activeFrames.length - 1)}
            value={safeFrameIndex}
            onChange={(e) => setCurrentFrameIndex(Number(e.target.value))}
            className="w-full accent-[#38AFA0] cursor-pointer h-2 bg-[#EAF2EF] rounded-lg appearance-none"
          />
          <div className="flex flex-wrap justify-between gap-2 text-[10px] font-mono text-[#71847E] mt-1.5">
            <span>00:00 (Night Baseline)</span>
            <span className="text-[#D69A36]">08:00 (Shift Handover)</span>
            <span className="text-[#D45F5F] font-bold">11:00 (Surge Peak Event)</span>
            <span>20:00 (Evening Cycle)</span>
          </div>
        </div>
      </div>

      {/* Frame Snapshot Telemetry Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-3.5 shadow-xs">
          <span className="text-[10px] text-[#71847E] uppercase font-mono block">
            Chemical Oxygen Demand (COD)
          </span>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-xl font-bold font-mono text-[#174F49]">
              {currentFrame.cod} mg/L
            </span>
            <span
              className={cn(
                "text-[10px] font-mono px-1.5 py-0.2 rounded font-medium",
                currentFrame.cod > 200
                  ? "bg-[#FDF2F2] text-[#D45F5F] border border-[#F8D7D7]"
                  : "bg-[#EDF7F2] text-[#27845F] border border-[#C5E6D6]"
              )}
            >
              {currentFrame.cod > 200 ? "EXCEEDED" : "NORMAL"}
            </span>
          </div>
          <div className="text-[10px] text-[#71847E] mt-1">DoE Statutory Limit: ≤ 200 mg/L</div>
        </div>

        <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-3.5 shadow-xs">
          <span className="text-[10px] text-[#71847E] uppercase font-mono block">
            Biological Aeration DO
          </span>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span
              className={cn(
                "text-xl font-bold font-mono",
                currentFrame.do < 2.0 ? "text-[#D45F5F]" : "text-[#27845F]"
              )}
            >
              {currentFrame.do} mg/L
            </span>
            <span
              className={cn(
                "text-[10px] font-mono px-1.5 py-0.2 rounded font-medium",
                currentFrame.do < 2.0
                  ? "bg-[#FDF2F2] text-[#D45F5F] border border-[#F8D7D7]"
                  : "bg-[#EDF7F2] text-[#27845F] border border-[#C5E6D6]"
              )}
            >
              {currentFrame.do < 2.0 ? "HYPOXIC" : "OPTIMAL"}
            </span>
          </div>
          <div className="text-[10px] text-[#71847E] mt-1">Operating Floor: 2.0 - 4.0 mg/L</div>
        </div>

        <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-3.5 shadow-xs">
          <span className="text-[10px] text-[#71847E] uppercase font-mono block">
            Total Suspended Solids (TSS)
          </span>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-xl font-bold font-mono text-[#263B38]">
              {currentFrame.tss} mg/L
            </span>
            <span className="text-[10px] font-mono bg-[#EDF7F2] text-[#27845F] border border-[#C5E6D6] px-1.5 py-0.2 rounded font-medium">
              STABLE
            </span>
          </div>
          <div className="text-[10px] text-[#71847E] mt-1">DoE Statutory Limit: ≤ 100 mg/L</div>
        </div>

        <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-3.5 shadow-xs">
          <span className="text-[10px] text-[#71847E] uppercase font-mono block">
            Inflow Hydraulic Rate
          </span>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-xl font-bold font-mono text-[#263B38]">
              {currentFrame.flowRate} m³/h
            </span>
            <span className="text-[10px] font-mono bg-[#FEF9EE] text-[#D69A36] border border-[#F6E2B3] px-1.5 py-0.2 rounded font-medium">
              84% LOAD
            </span>
          </div>
          <div className="text-[10px] text-[#71847E] mt-1">Design Capacity: 200 m³/h</div>
        </div>
      </div>

      {/* Before / During / After Incident Telemetry Comparison Matrix */}
      <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-4.5 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-[#E1EAE6] mb-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide text-[#174F49] flex items-center gap-1.5">
              <Layers className="h-4 w-4 text-[#38AFA0]" />
              Forensic Phase Comparison (Pre-Incident vs Incident Peak vs Containment)
            </h3>
            <p className="text-[11px] text-[#71847E] mt-0.5">
              Synchronized 3-stage baseline evaluation for root cause analysis verification.
            </p>
          </div>
          <span className="text-[10px] font-mono bg-[#F6F9F8] text-[#174F49] px-2.5 py-1 rounded border border-[#E1EAE6]">
            Incident Ref: {focusedIncident?.incidentCode || "INC-2026-1189"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Phase 1: Pre-Incident Baseline */}
          <div className="rounded-lg border border-[#E1EAE6] bg-[#F6F9F8] p-3.5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono font-bold uppercase text-[#71847E]">
                Phase 1: Pre-Incident
              </span>
              <span className="text-[10px] font-mono text-[#174F49] font-medium bg-[#FFFFFF] px-1.5 py-0.5 rounded border border-[#E1EAE6]">
                08:00 BST
              </span>
            </div>
            <div className="space-y-1.5 text-xs font-mono">
              <div className="flex justify-between py-0.5 border-b border-[#E1EAE6]/50">
                <span className="text-[#71847E]">COD:</span>
                <span className="font-bold text-[#27845F]">142.0 mg/L</span>
              </div>
              <div className="flex justify-between py-0.5 border-b border-[#E1EAE6]/50">
                <span className="text-[#71847E]">Aeration DO:</span>
                <span className="font-bold text-[#27845F]">2.45 mg/L</span>
              </div>
              <div className="flex justify-between py-0.5 border-b border-[#E1EAE6]/50">
                <span className="text-[#71847E]">TSS Solids:</span>
                <span className="font-bold text-[#27845F]">58.0 mg/L</span>
              </div>
              <div className="flex justify-between py-0.5">
                <span className="text-[#71847E]">Hydraulic Inflow:</span>
                <span className="font-bold text-[#263B38]">155.0 m³/h</span>
              </div>
            </div>
            <div className="mt-2.5 pt-2 border-t border-[#E1EAE6] flex items-center gap-1.5 text-[10px] text-[#27845F]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Full statutory compliance across all units</span>
            </div>
          </div>

          {/* Phase 2: Incident Surge Peak */}
          <div className="rounded-lg border border-[#F8D7D7] bg-[#FDF2F2] p-3.5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono font-bold uppercase text-[#D45F5F]">
                Phase 2: Incident Peak
              </span>
              <span className="text-[10px] font-mono text-[#D45F5F] font-bold bg-[#FFFFFF] px-1.5 py-0.5 rounded border border-[#F8D7D7]">
                11:00 BST
              </span>
            </div>
            <div className="space-y-1.5 text-xs font-mono">
              <div className="flex justify-between py-0.5 border-b border-[#F8D7D7]/50">
                <span className="text-[#71847E]">COD:</span>
                <span className="font-bold text-[#D69A36]">188.5 mg/L (+32.7%)</span>
              </div>
              <div className="flex justify-between py-0.5 border-b border-[#F8D7D7]/50">
                <span className="text-[#71847E]">Aeration DO:</span>
                <span className="font-bold text-[#D45F5F]">1.55 mg/L (-36.7%)</span>
              </div>
              <div className="flex justify-between py-0.5 border-b border-[#F8D7D7]/50">
                <span className="text-[#71847E]">TSS Solids:</span>
                <span className="font-bold text-[#263B38]">68.0 mg/L (+17.2%)</span>
              </div>
              <div className="flex justify-between py-0.5">
                <span className="text-[#71847E]">Hydraulic Inflow:</span>
                <span className="font-bold text-[#D45F5F]">168.4 m³/h</span>
              </div>
            </div>
            <div className="mt-2.5 pt-2 border-t border-[#F8D7D7] flex items-center gap-1.5 text-[10px] text-[#D45F5F]">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Blower #03 trip & sudden alkaline surge</span>
            </div>
          </div>

          {/* Phase 3: Post-Containment Current */}
          <div className="rounded-lg border border-[#C5E6D6] bg-[#EDF7F2] p-3.5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono font-bold uppercase text-[#27845F]">
                Phase 3: Containment
              </span>
              <span className="text-[10px] font-mono text-[#27845F] font-bold bg-[#FFFFFF] px-1.5 py-0.5 rounded border border-[#C5E6D6]">
                12:00 BST
              </span>
            </div>
            <div className="space-y-1.5 text-xs font-mono">
              <div className="flex justify-between py-0.5 border-b border-[#C5E6D6]/50">
                <span className="text-[#71847E]">COD:</span>
                <span className="font-bold text-[#174F49]">174.0 mg/L (-7.6%)</span>
              </div>
              <div className="flex justify-between py-0.5 border-b border-[#C5E6D6]/50">
                <span className="text-[#71847E]">Aeration DO:</span>
                <span className="font-bold text-[#27845F]">1.95 mg/L (+25.8%)</span>
              </div>
              <div className="flex justify-between py-0.5 border-b border-[#C5E6D6]/50">
                <span className="text-[#71847E]">TSS Solids:</span>
                <span className="font-bold text-[#27845F]">64.0 mg/L</span>
              </div>
              <div className="flex justify-between py-0.5">
                <span className="text-[#71847E]">Hydraulic Inflow:</span>
                <span className="font-bold text-[#263B38]">162.0 m³/h</span>
              </div>
            </div>
            <div className="mt-2.5 pt-2 border-t border-[#C5E6D6] flex items-center gap-1.5 text-[10px] text-[#27845F]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Blower #04 engaged; DO recovering</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reconstructed Trend Canvas */}
      <TelemetryTrendChart data={activeFrames} />

      {/* Chronological High-Frequency Blackbox Event Stream */}
      <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-4.5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-[#E1EAE6]">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide text-[#174F49] flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#38AFA0]" />
              Chronological High-Frequency Event Feed ({filteredEvents.length} Events)
            </h3>
            <p className="text-[11px] text-[#71847E] mt-0.5">
              High-rate digital inputs, telemetry threshold crossings, PLC alarms, and operator overrides.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative w-48">
              <Search className="h-3.5 w-3.5 text-[#71847E] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Search events..."
                value={eventSearch}
                onChange={(e) => setEventSearch(e.target.value)}
                className="pl-8 text-xs h-8"
              />
            </div>

            <div className="flex items-center gap-1 border border-[#E1EAE6] rounded-lg p-0.5 bg-[#F6F9F8] text-[11px] font-mono">
              <Filter className="h-3 w-3 text-[#71847E] ml-1.5 mr-0.5" />
              {(["ALL", "TRIP", "ALARM", "OPERATOR_ACTION"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setSelectedEventType(t)}
                  className={cn(
                    "px-2 py-0.5 rounded text-[10px] transition-colors",
                    selectedEventType === t
                      ? "bg-[#FFFFFF] text-[#174F49] font-bold shadow-2xs"
                      : "text-[#71847E] hover:text-[#263B38]"
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Event List Table */}
        <div className="border border-[#E1EAE6] rounded-xl overflow-x-auto shadow-xs">
          <table className="w-full text-left text-xs min-w-[880px]">
            <thead className="bg-[#F6F9F8] border-b border-[#E1EAE6] text-[#71847E] font-mono text-[10px] uppercase">
              <tr>
                <th className="py-2.5 px-3 w-[120px] whitespace-nowrap">Time</th>
                <th className="py-2.5 px-3 w-[110px] whitespace-nowrap">Equipment</th>
                <th className="py-2.5 px-3 w-[180px] whitespace-nowrap">Stage</th>
                <th className="py-2.5 px-3 w-[140px] whitespace-nowrap">Type</th>
                <th className="py-2.5 px-3 w-[100px] whitespace-nowrap">Severity</th>
                <th className="py-2.5 px-3 min-w-[240px]">Event Detail</th>
                <th className="py-2.5 px-3 text-right w-[110px] whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E1EAE6] font-sans">
              {filteredEvents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#71847E] text-xs">
                    No blackbox events matching filter criteria.
                  </td>
                </tr>
              ) : (
                paginatedEvents.map((evt) => (
                  <tr
                    key={evt.id}
                    className="hover:bg-[#F6F9F8] transition-colors cursor-pointer"
                    onClick={() => setSelectedEventModal(evt)}
                  >
                    <td className="py-2 px-3 font-mono font-bold text-[#174F49] whitespace-nowrap">
                      {evt.time} BST
                    </td>
                    <td className="py-2 px-3 font-mono font-bold text-[#263B38] whitespace-nowrap">
                      {evt.equipmentTag}
                    </td>
                    <td className="py-2 px-3 text-[#71847E] max-w-[180px] truncate whitespace-nowrap" title={evt.stageName}>
                      {evt.stageName}
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded text-[10px] font-mono uppercase font-medium",
                          evt.eventType === "TRIP" &&
                            "bg-[#FDF2F2] text-[#D45F5F] border border-[#F8D7D7]",
                          evt.eventType === "ALARM" &&
                            "bg-[#FEF9EE] text-[#D69A36] border border-[#F6E2B3]",
                          evt.eventType === "OPERATOR_ACTION" &&
                            "bg-[#EFF6FA] text-[#438BB5] border border-[#BFDCED]"
                        )}
                      >
                        {evt.eventType.replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded text-[10px] font-mono uppercase font-semibold",
                          evt.severity === "critical" && "text-[#D45F5F]",
                          evt.severity === "warning" && "text-[#D69A36]",
                          evt.severity === "info" && "text-[#71847E]"
                        )}
                      >
                        {evt.severity}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-[#263B38] font-medium max-w-sm truncate" title={evt.description}>
                      {evt.description}
                    </td>
                    <td className="py-2 px-3 text-right whitespace-nowrap">
                      <Button
                        variant="secondary"
                        size="sm"
                        className="h-7 text-[10px] font-mono px-2"
                        onClick={(e) => {
                          e.stopPropagation();
                          jumpToEvent(evt);
                        }}
                      >
                        Sync Frame <ChevronRight className="h-3 w-3 ml-0.5" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <Pagination
            currentPage={safeEventPage}
            totalItems={filteredEvents.length}
            pageSize={eventPageSize}
            onPageChange={setEventPage}
            onPageSizeChange={setEventPageSize}
            pageSizeOptions={[5, 6, 10, 20]}
            itemLabel="events"
          />
        </div>
      </div>

      {/* Selected Blackbox Event Inspector Drawer (Enterprise Modernized) */}
      {selectedEventModal && (
        <Drawer
          isOpen={!!selectedEventModal}
          onClose={() => setSelectedEventModal(null)}
          title={`Forensic Event: ${selectedEventModal.equipmentTag}`}
          subtitle={`Recorded at ${selectedEventModal.time} BST in ${selectedEventModal.stageName}`}
          badge={{
            label: selectedEventModal.eventType.replace("_", " "),
            variant:
              selectedEventModal.severity === "critical"
                ? "critical"
                : selectedEventModal.severity === "warning"
                ? "warning"
                : "info",
          }}
          size="lg"
          footer={
            <div className="flex items-center justify-between w-full">
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  jumpToEvent(selectedEventModal);
                  setSelectedEventModal(null);
                }}
              >
                Sync Flight Scrubber to Frame
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setSelectedEventModal(null)}>
                Close
              </Button>
            </div>
          }
        >
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] p-3.5 shadow-2xs">
                <span className="text-[10px] uppercase font-mono text-[#71847E] block mb-1">Event Classification</span>
                <span className="font-bold text-[#174F49] text-sm block font-mono">
                  {selectedEventModal.eventType.replace("_", " ")}
                </span>
                <span className="text-[10px] text-[#71847E] font-mono mt-0.5 block">
                  SCADA Tag: {selectedEventModal.equipmentTag}
                </span>
              </div>
              <div className="rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] p-3.5 shadow-2xs">
                <span className="text-[10px] uppercase font-mono text-[#71847E] block mb-1">Severity Horizon</span>
                <span className={cn("font-bold text-sm block font-mono uppercase", selectedEventModal.severity === "critical" ? "text-[#D45F5F]" : "text-[#D69A36]")}>
                  {selectedEventModal.severity}
                </span>
                <span className="text-[10px] text-[#71847E] font-mono mt-0.5 block">
                  Recorded at {selectedEventModal.time} BST
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-4 shadow-2xs">
              <span className="text-[10px] uppercase font-mono text-[#71847E] block font-semibold mb-1">
                Telemetry Log & Incident Description
              </span>
              <p className="text-[#263B38] text-xs leading-relaxed">
                {selectedEventModal.description}
              </p>
            </div>

            <div className="rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] p-3.5 font-mono text-[11px] space-y-2">
              <div className="flex justify-between">
                <span className="text-[#71847E]">Monitored Unit Stage:</span>
                <span className="font-bold text-[#263B38]">{selectedEventModal.stageName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#71847E]">Event ID / Bus Frame:</span>
                <span className="font-bold text-[#174F49]">FR-FRAME-{selectedEventModal.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#71847E]">Data Ingestion Protocol:</span>
                <span className="text-[#263B38]">Modbus RTU / SCADA Bus Telemetry Gateway</span>
              </div>
            </div>
          </div>
        </Drawer>
      )}
        </>
      )}
    </div>
  );
}
