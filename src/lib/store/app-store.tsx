"use client";

import * as React from "react";
import {
  PlantSummary,
  MetricData,
  TreatmentStage,
  IncidentRecord,
  TelemetryPoint,
  SystemNotification,
  SensorRow,
  BenchLog,
  UploadedDataset,
  BlackboxEvent,
  Hypothesis,
  CapaAction,
  GlobalSearchResult,
  ToastMessage,
  IncidentStatus,
  InvestigationState,
  EvidenceItem,
  MissingEvidenceItem,
  EvidenceProvenance,
  ScientificResolutionState,
  ComparabilityCheckResult,
  PlantKey,
} from "@/types";
import {
  MOCK_PLANT,
  MOCK_KPIS,
  MOCK_TREATMENT_STAGES,
  MOCK_INCIDENTS,
  MOCK_TELEMETRY_24H,
  MOCK_NOTIFICATIONS,
  MOCK_SENSORS,
  MOCK_BENCH_LOGS,
  MOCK_DATASETS,
  MOCK_BLACKBOX_EVENTS,
  MOCK_HYPOTHESES,
  MOCK_CAPA_ACTIONS,
} from "@/lib/mock-data";

interface AppContextType {
  // State
  plant: PlantSummary;
  kpis: MetricData[];
  stages: TreatmentStage[];
  incidents: IncidentRecord[];
  telemetry24h: TelemetryPoint[];
  notifications: SystemNotification[];
  sensors: SensorRow[];
  benchLogs: BenchLog[];
  uploadedDatasets: UploadedDataset[];
  blackboxEvents: BlackboxEvent[];
  hypotheses: Hypothesis[];
  capaActions: CapaAction[];
  toasts: ToastMessage[];
  selectedIncidentId: string | null;
  selectedPlantId: PlantKey;
  selectedFindingId: string | null;
  activeTrain: "All" | "Train A" | "Train B";
  isGlobalSearchOpen: boolean;

  // Actions
  setIsGlobalSearchOpen: (open: boolean) => void;
  setSelectedIncidentId: (id: string | null) => void;
  setSelectedPlantId: (plantId: PlantKey) => void;
  setSelectedFindingId: (findingId: string | null) => void;
  setActiveTrain: (train: "All" | "Train A" | "Train B") => void;
  addToast: (toast: Omit<ToastMessage, "id">) => void;
  removeToast: (id: string) => void;
  refreshTelemetry: () => void;
  updatePumpState: (stageId: string, pumpTag: string, newState: "RUNNING" | "STANDBY" | "TRIP") => void;
  createIncident: (incident: Omit<IncidentRecord, "id" | "incidentCode">) => IncidentRecord;
  updateIncidentStatus: (id: string, status: IncidentStatus, containmentAction?: string) => void;
  assignIncidentEngineer: (id: string, engineer: string) => void;
  logLabVerification: (data: { sensorTag: string; labValue: number; unit: string; method: string; chemist: string }) => BenchLog;
  importDataset: (dataset: Omit<UploadedDataset, "id" | "uploadedAt">) => UploadedDataset;
  deleteDataset: (id: string) => void;
  addHypothesis: (hypo: Omit<Hypothesis, "id" | "supportingEvidence" | "contradictingEvidence" | "missingEvidence"> & {
    supportingEvidence?: EvidenceItem[];
    contradictingEvidence?: EvidenceItem[];
    missingEvidence?: MissingEvidenceItem[];
  }) => Hypothesis;
  updateHypothesisStatus: (id: string, status: "verified" | "investigating" | "disproven") => void;
  updateHypothesisState: (id: string, state: InvestigationState) => void;
  addEvidenceToHypothesis: (hypothesisId: string, type: "supporting" | "contradicting", evidence: Omit<EvidenceItem, "id">) => void;
  addMissingEvidenceToHypothesis: (hypothesisId: string, item: Omit<MissingEvidenceItem, "id">) => void;
  dispatchWorkOrderFromMissingEvidence: (
    hypothesisId: string,
    missingEvidenceId: string,
    options?: { owner?: string; priority?: CapaAction["priority"]; deadline?: string }
  ) => CapaAction | null;
  createCapaAction: (action: Omit<CapaAction, "id" | "code">) => CapaAction;
  updateCapaStatus: (id: string, status: CapaAction["status"], notes?: string) => void;
  recordRetest: (capaId: string, testResult: { parameter: string; value: number; unit: string; thresholdLimit: number; testedBy: string }) => void;
  recordScientificRetest: (
    capaId: string,
    testData: {
      parameter: string;
      value: number;
      unit: string;
      thresholdLimit: number;
      testedBy: string;
      samplingPoint?: string;
      method?: string;
      sampleType?: string;
      provenance?: EvidenceProvenance;
      reportingWindowValid?: boolean;
      methodCompatible?: boolean;
      sampleTypeMatched?: boolean;
      metadataComplete?: boolean;
      limitApplicable?: boolean;
      forceOutcome?: ScientificResolutionState;
    }
  ) => { passed: boolean; resolutionState: ScientificResolutionState; reasons: string[] };
  signOffDoeAttestation: (capaId: string, officerName: string) => boolean;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  globalSearch: (query: string) => GlobalSearchResult[];
  resetToDemoDefaults: () => void;
}

const AppContext = React.createContext<AppContextType | null>(null);

const STORAGE_KEY_PREFIX = "aquaops_store_v1_";

function loadStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === "undefined") return defaultValue;
  try {
    const item = window.localStorage.getItem(STORAGE_KEY_PREFIX + key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function saveStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY_PREFIX + key, JSON.stringify(value));
  } catch {
    // Ignore quota errors in demo mode
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  // Initialize with deterministic defaults for flawless SSR matching
  const [plant, setPlant] = React.useState<PlantSummary>(MOCK_PLANT);
  const [kpis, setKpis] = React.useState<MetricData[]>(MOCK_KPIS);
  const [stages, setStages] = React.useState<TreatmentStage[]>(MOCK_TREATMENT_STAGES);
  const [incidents, setIncidents] = React.useState<IncidentRecord[]>(MOCK_INCIDENTS);
  const [telemetry24h, setTelemetry24h] = React.useState<TelemetryPoint[]>(MOCK_TELEMETRY_24H);
  const [notifications, setNotifications] = React.useState<SystemNotification[]>(MOCK_NOTIFICATIONS);
  const [sensors, setSensors] = React.useState<SensorRow[]>(MOCK_SENSORS);
  const [benchLogs, setBenchLogs] = React.useState<BenchLog[]>(MOCK_BENCH_LOGS);
  const [uploadedDatasets, setUploadedDatasets] = React.useState<UploadedDataset[]>(MOCK_DATASETS);
  const [blackboxEvents, setBlackboxEvents] = React.useState<BlackboxEvent[]>(MOCK_BLACKBOX_EVENTS);
  const [hypotheses, setHypotheses] = React.useState<Hypothesis[]>(MOCK_HYPOTHESES);
  const [capaActions, setCapaActions] = React.useState<CapaAction[]>(MOCK_CAPA_ACTIONS);
  
  const [toasts, setToasts] = React.useState<ToastMessage[]>([]);
  const [selectedIncidentId, setSelectedIncidentId] = React.useState<string | null>(null);
  const [selectedPlantId, setSelectedPlantId] = React.useState<PlantKey>("Biological");
  const [selectedFindingId, setSelectedFindingId] = React.useState<string | null>("finding-do-temp-collapse");
  const [activeTrain, setActiveTrain] = React.useState<"All" | "Train A" | "Train B">("All");
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = React.useState<boolean>(false);

  const hasHydratedRef = React.useRef(false);

  // Client hydration on mount
  React.useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const storedPlant = loadStorage("plant", null);
        if (storedPlant) setPlant(storedPlant);

        const storedKpis = loadStorage("kpis", null);
        if (storedKpis) setKpis(storedKpis);

        const storedStages = loadStorage("stages", null);
        if (storedStages) setStages(storedStages);

        const storedIncidents = loadStorage("incidents", null);
        if (storedIncidents) setIncidents(storedIncidents);

        const storedTelemetry = loadStorage("telemetry24h", null);
        if (storedTelemetry) setTelemetry24h(storedTelemetry);

        const storedNotifs = loadStorage("notifications", null);
        if (storedNotifs) setNotifications(storedNotifs);

        const storedSensors = loadStorage("sensors", null);
        if (storedSensors) setSensors(storedSensors);

        const storedBench = loadStorage("benchLogs", null);
        if (storedBench) setBenchLogs(storedBench);

        const storedDs = loadStorage("uploadedDatasets", null);
        if (storedDs) setUploadedDatasets(storedDs);

        const storedEvts = loadStorage("blackboxEvents", null);
        if (storedEvts) setBlackboxEvents(storedEvts);

        const storedHypo = loadStorage("hypotheses", null);
        if (storedHypo) setHypotheses(storedHypo);

        const storedCapa = loadStorage("capaActions", null);
        if (storedCapa) setCapaActions(storedCapa);

        const storedPlantId = loadStorage("selectedPlantId", null);
        if (storedPlantId && (storedPlantId === "Biological" || storedPlantId === "CAS" || storedPlantId === "MBR-RO")) {
          setSelectedPlantId(storedPlantId);
        }

        const storedFindingId = loadStorage("selectedFindingId", null);
        if (storedFindingId) setSelectedFindingId(storedFindingId);
      } catch {
        // Fallback to defaults
      } finally {
        hasHydratedRef.current = true;
      }
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  // Synchronize state changes to localStorage only AFTER hydration has occurred
  React.useEffect(() => { if (hasHydratedRef.current) saveStorage("selectedPlantId", selectedPlantId); }, [selectedPlantId]);
  React.useEffect(() => { if (hasHydratedRef.current) saveStorage("selectedFindingId", selectedFindingId); }, [selectedFindingId]);
  React.useEffect(() => { if (hasHydratedRef.current) saveStorage("plant", plant); }, [plant]);
  React.useEffect(() => { if (hasHydratedRef.current) saveStorage("kpis", kpis); }, [kpis]);
  React.useEffect(() => { if (hasHydratedRef.current) saveStorage("stages", stages); }, [stages]);
  React.useEffect(() => { if (hasHydratedRef.current) saveStorage("incidents", incidents); }, [incidents]);
  React.useEffect(() => { if (hasHydratedRef.current) saveStorage("telemetry24h", telemetry24h); }, [telemetry24h]);
  React.useEffect(() => { if (hasHydratedRef.current) saveStorage("notifications", notifications); }, [notifications]);
  React.useEffect(() => { if (hasHydratedRef.current) saveStorage("sensors", sensors); }, [sensors]);
  React.useEffect(() => { if (hasHydratedRef.current) saveStorage("benchLogs", benchLogs); }, [benchLogs]);
  React.useEffect(() => { if (hasHydratedRef.current) saveStorage("uploadedDatasets", uploadedDatasets); }, [uploadedDatasets]);
  React.useEffect(() => { if (hasHydratedRef.current) saveStorage("blackboxEvents", blackboxEvents); }, [blackboxEvents]);
  React.useEffect(() => { if (hasHydratedRef.current) saveStorage("hypotheses", hypotheses); }, [hypotheses]);
  React.useEffect(() => { if (hasHydratedRef.current) saveStorage("capaActions", capaActions); }, [capaActions]);

  // Toast dispatch
  const addToast = React.useCallback((toast: Omit<ToastMessage, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newToast: ToastMessage = { ...toast, id, timestamp: Date.now() };
    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Keyboard shortcut for Global Search (Cmd+K / Ctrl+K)
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsGlobalSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Action: Live Telemetry Refresh Simulation
  const refreshTelemetry = React.useCallback(() => {
    // Generate slight deterministic fluctuation to simulate live Modbus RTU telemetry
    setKpis((prev) =>
      prev.map((kpi) => {
        const delta = (Math.random() - 0.5) * 0.4;
        const newVal = Number((kpi.value + delta).toFixed(2));
        const newSpark = [...kpi.sparkline.slice(1), newVal];
        return {
          ...kpi,
          value: newVal,
          sparkline: newSpark,
          lastUpdated: "Just now",
        };
      })
    );

    setPlant((prev) => ({
      ...prev,
      lastTelemetrySync: new Date().toISOString(),
      currentFlowRateM3Hr: Number((168.4 + (Math.random() - 0.5) * 2).toFixed(1)),
      treatedTodayM3: prev.treatedTodayM3 + 4,
    }));

    addToast({
      title: "Telemetry Refreshed",
      description: "Successfully polled Modbus RTU / MQTT Gateway sensors (18/18 online).",
      type: "success",
    });
  }, [addToast]);

  // Action: Actuator / Pump manual toggle
  const updatePumpState = React.useCallback((stageId: string, pumpTag: string, newState: "RUNNING" | "STANDBY" | "TRIP") => {
    setStages((prev) =>
      prev.map((st) => {
        if (st.id !== stageId) return st;
        const updatedPumps = st.pumps?.map((p) => (p.tag === pumpTag ? { ...p, state: newState } : p));
        return { ...st, pumps: updatedPumps };
      })
    );

    // Add blackbox event log
    const eventTime = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const newEvent: BlackboxEvent = {
      id: `evt-${Date.now()}`,
      timestamp: new Date().toISOString(),
      time: eventTime,
      equipmentTag: pumpTag,
      stageName: stages.find((s) => s.id === stageId)?.name || "ETP Unit",
      eventType: "OPERATOR_ACTION",
      description: `Operator manual actuator override: Set ${pumpTag} state to ${newState}.`,
      severity: newState === "TRIP" ? "critical" : "info",
    };
    setBlackboxEvents((prev) => [newEvent, ...prev]);

    addToast({
      title: "Pump Actuator Updated",
      description: `${pumpTag} transitioned to ${newState} state.`,
      type: newState === "TRIP" ? "warning" : "info",
    });
  }, [stages, addToast]);

  // Action: Create Incident
  const createIncident = React.useCallback((incidentData: Omit<IncidentRecord, "id" | "incidentCode">): IncidentRecord => {
    const nextNumber = 1190 + incidents.length;
    const newCode = `INC-2026-${nextNumber}`;
    const newId = `inc-${Date.now()}`;
    const newIncident: IncidentRecord = {
      ...incidentData,
      id: newId,
      incidentCode: newCode,
      history: [
        {
          timestamp: new Date().toLocaleDateString("en-GB") + " " + new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) + " BST",
          action: "Incident Reported & Dispatched via Control Center",
          actor: incidentData.assignedEngineer || "Lead Operator",
        },
      ],
    };

    setIncidents((prev) => [newIncident, ...prev]);
    setPlant((prev) => ({
      ...prev,
      activeIncidentsCount: prev.activeIncidentsCount + 1,
      status: "Critical Exceedance",
      statusLevel: "critical",
    }));

    // Add high-priority system notification
    const newNotif: SystemNotification = {
      id: `notif-${Date.now()}`,
      title: `${incidentData.severity.toUpperCase()} Incident: ${newCode}`,
      description: `${incidentData.title} in ${incidentData.stageName}.`,
      timestamp: "Just now",
      severity: incidentData.severity,
      read: false,
      sourceModule: "Incident Center",
      actionUrl: "/incidents",
    };
    setNotifications((prev) => [newNotif, ...prev]);

    addToast({
      title: `Incident ${newCode} Dispatched`,
      description: `${incidentData.title} logged for triage.`,
      type: "error",
    });

    return newIncident;
  }, [incidents.length, addToast]);

  // Action: Update Incident Status
  const updateIncidentStatus = React.useCallback((id: string, status: IncidentStatus, containmentAction?: string) => {
    setIncidents((prev) =>
      prev.map((inc) => {
        if (inc.id !== id) return inc;
        const nowStr = new Date().toLocaleDateString("en-GB") + " " + new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) + " BST";
        const history = inc.history || [];
        return {
          ...inc,
          status,
          containmentAction: containmentAction || inc.containmentAction,
          history: [
            ...history,
            {
              timestamp: nowStr,
              action: `Status transitioned to ${status.toUpperCase()}${containmentAction ? `: ${containmentAction}` : ""}`,
              actor: inc.assignedEngineer || "Duty Officer",
            },
          ],
        };
      })
    );

    addToast({
      title: "Incident Triage Updated",
      description: `Incident status updated to ${status.replace("_", " ").toUpperCase()}.`,
      type: "success",
    });
  }, [addToast]);

  // Action: Assign Engineer
  const assignIncidentEngineer = React.useCallback((id: string, engineer: string) => {
    setIncidents((prev) =>
      prev.map((inc) => (inc.id === id ? { ...inc, assignedEngineer: engineer } : inc))
    );
    addToast({
      title: "Engineer Assigned",
      description: `Assigned to ${engineer}.`,
      type: "info",
    });
  }, [addToast]);

  // Action: Log Lab Verification (Data Studio)
  const logLabVerification = React.useCallback((data: { sensorTag: string; labValue: number; unit: string; method: string; chemist: string }): BenchLog => {
    const sensor = sensors.find((s) => s.tag === data.sensorTag);
    const onlineNum = sensor ? parseFloat(sensor.currentValue.replace(/[^0-9.]/g, "")) : data.labValue;
    const delta = Number((data.labValue - onlineNum).toFixed(2));
    const isDriftAlert = Math.abs(delta) > (onlineNum * 0.05);

    const newLog: BenchLog = {
      id: `bench-${Date.now()}`,
      testDate: new Date().toLocaleDateString("en-GB") + " " + new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
      sensorTag: data.sensorTag,
      parameter: sensor?.parameter || "Effluent Parameter",
      onlineValue: onlineNum,
      labValue: data.labValue,
      unit: data.unit,
      driftDelta: delta,
      method: data.method,
      chemist: data.chemist,
      status: isDriftAlert ? "drift_alert" : "verified",
    };

    setBenchLogs((prev) => [newLog, ...prev]);

    // Update sensor calibration status
    setSensors((prev) =>
      prev.map((s) => {
        if (s.tag !== data.sensorTag) return s;
        return {
          ...s,
          driftStatus: isDriftAlert ? "minor_drift" : "calibrated",
          lastCalibration: new Date().toISOString().split("T")[0],
        };
      })
    );

    addToast({
      title: "Benchtop Test Recorded",
      description: `${data.sensorTag} verified. Drift: ${delta > 0 ? `+${delta}` : delta} ${data.unit}.`,
      type: isDriftAlert ? "warning" : "success",
    });

    return newLog;
  }, [sensors, addToast]);

  // Action: Import Dataset (Data Studio)
  const importDataset = React.useCallback((datasetData: Omit<UploadedDataset, "id" | "uploadedAt">): UploadedDataset => {
    const newDs: UploadedDataset = {
      ...datasetData,
      id: `ds-${Date.now()}`,
      uploadedAt: new Date().toLocaleDateString("en-GB") + " " + new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) + " BST",
    };

    setUploadedDatasets((prev) => [newDs, ...prev]);

    if (newDs.status === "breach_detected") {
      addToast({
        title: "Dataset Imported with Breaches",
        description: `Uploaded ${newDs.filename}. Exceedances detected in laboratory metrics.`,
        type: "warning",
      });
    } else {
      addToast({
        title: "Dataset Imported Successfully",
        description: `Imported ${newDs.filename} (${newDs.rowCount} rows verified compliant).`,
        type: "success",
      });
    }

    return newDs;
  }, [addToast]);

  // Action: Delete Dataset
  const deleteDataset = React.useCallback((id: string) => {
    setUploadedDatasets((prev) => prev.filter((ds) => ds.id !== id));
    addToast({
      title: "Dataset Removed",
      description: "Dataset deleted from operational workspace.",
      type: "info",
    });
  }, [addToast]);

  // Action: Add Hypothesis (Investigation)
  const addHypothesis = React.useCallback(
    (
      hypoData: Omit<Hypothesis, "id" | "supportingEvidence" | "contradictingEvidence" | "missingEvidence"> & {
        supportingEvidence?: EvidenceItem[];
        contradictingEvidence?: EvidenceItem[];
        missingEvidence?: MissingEvidenceItem[];
      }
    ): Hypothesis => {
      const nextId = `hyp-0${hypotheses.length + 1}`;
      const nowStr = new Date().toLocaleDateString("en-GB") + " " + new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) + " BST";
      const newHypo: Hypothesis = {
        ...hypoData,
        id: nextId,
        family: hypoData.family || "Organic Treatment Response",
        state: hypoData.state || "NEEDS_VERIFICATION",
        supportingEvidence: hypoData.supportingEvidence || [],
        contradictingEvidence: hypoData.contradictingEvidence || [],
        missingEvidence: hypoData.missingEvidence || [],
        auditHistory: [
          { timestamp: nowStr, action: `Hypothesis created and linked to investigation`, actor: hypoData.assignedInvestigator || "System Engine" },
        ],
        domain: hypoData.domain || "Biological Inactivation",
        likelihood: hypoData.likelihood || 50,
        status: hypoData.status || "investigating",
      };

      setHypotheses((prev) => [newHypo, ...prev]);

      addToast({
        title: "Investigation Hypothesis Added",
        description: `Hypothesis ${nextId.toUpperCase()} (${newHypo.family}) linked to active case.`,
        type: "success",
      });

      return newHypo;
    },
    [hypotheses.length, addToast]
  );

  // Action: Update Hypothesis Qualitative State
  const updateHypothesisState = React.useCallback((id: string, state: InvestigationState) => {
    const nowStr = new Date().toLocaleDateString("en-GB") + " " + new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) + " BST";

    setHypotheses((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        const legacyStatus =
          state === "POTENTIALLY_SUPPORTED" ? "verified" : state === "CONTRADICTED_BY_PROCESS_DATA" ? "disproven" : "investigating";
        const legacyLikelihood =
          state === "POTENTIALLY_SUPPORTED" ? 90 : state === "CONTRADICTED_BY_PROCESS_DATA" ? 10 : 50;

        return {
          ...h,
          state,
          status: legacyStatus,
          likelihood: legacyLikelihood,
          auditHistory: [
            ...(h.auditHistory || []),
            {
              timestamp: nowStr,
              action: `Investigation state updated to ${state}`,
              actor: h.assignedInvestigator || "Lead Investigator",
            },
          ],
        };
      })
    );

    addToast({
      title: "Qualitative State Updated",
      description: `Hypothesis ${id.toUpperCase()} set to ${state.replace(/_/g, " ")}.`,
      type: state === "POTENTIALLY_SUPPORTED" ? "success" : state === "CONTRADICTED_BY_PROCESS_DATA" ? "warning" : "info",
    });
  }, [addToast]);

  // Action: Update Hypothesis Status (Legacy compatibility)
  const updateHypothesisStatus = React.useCallback((id: string, status: "verified" | "investigating" | "disproven") => {
    const stateMapping: Record<string, InvestigationState> = {
      verified: "POTENTIALLY_SUPPORTED",
      investigating: "NEEDS_VERIFICATION",
      disproven: "CONTRADICTED_BY_PROCESS_DATA",
    };
    updateHypothesisState(id, stateMapping[status] || "NEEDS_VERIFICATION");
  }, [updateHypothesisState]);

  // Action: Add Evidence Item to Hypothesis (Supporting or Contradicting)
  const addEvidenceToHypothesis = React.useCallback(
    (hypothesisId: string, type: "supporting" | "contradicting", evidence: Omit<EvidenceItem, "id">) => {
      const nowStr = new Date().toLocaleDateString("en-GB") + " " + new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) + " BST";
      const newEv: EvidenceItem = {
        ...evidence,
        id: `ev-${Date.now().toString().slice(-4)}`,
      };

      setHypotheses((prev) =>
        prev.map((h) => {
          if (h.id !== hypothesisId) return h;
          const updatedSupporting = type === "supporting" ? [...h.supportingEvidence, newEv] : h.supportingEvidence;
          const updatedContradicting = type === "contradicting" ? [...h.contradictingEvidence, newEv] : h.contradictingEvidence;

          return {
            ...h,
            supportingEvidence: updatedSupporting,
            contradictingEvidence: updatedContradicting,
            auditHistory: [
              ...(h.auditHistory || []),
              {
                timestamp: nowStr,
                action: `Added ${type} evidence: ${newEv.title} (${newEv.provenanceStatus})`,
                actor: "Lead Investigator",
              },
            ],
          };
        })
      );

      addToast({
        title: `Added ${type === "supporting" ? "Supporting" : "Contradicting"} Evidence`,
        description: `${newEv.title} attached to ${hypothesisId.toUpperCase()}.`,
        type: "info",
      });
    },
    [addToast]
  );

  // Action: Add Missing Evidence Item to Hypothesis
  const addMissingEvidenceToHypothesis = React.useCallback(
    (hypothesisId: string, item: Omit<MissingEvidenceItem, "id">) => {
      const newMissing: MissingEvidenceItem = {
        ...item,
        id: `miss-${Date.now().toString().slice(-4)}`,
        dispatchableWorkOrder: true,
      };

      setHypotheses((prev) =>
        prev.map((h) => {
          if (h.id !== hypothesisId) return h;
          return {
            ...h,
            missingEvidence: [...(h.missingEvidence || []), newMissing],
          };
        })
      );

      addToast({
        title: "Missing Evidence Requirement Logged",
        description: `Targeting: ${item.parameter} at ${item.targetSamplingPoint}.`,
        type: "warning",
      });
    },
    [addToast]
  );

  // Action: Dispatch Work Order From Missing Evidence (Matrix-to-Ledger Integration)
  const dispatchWorkOrderFromMissingEvidence = React.useCallback(
    (
      hypothesisId: string,
      missingEvidenceId: string,
      options?: { owner?: string; priority?: CapaAction["priority"]; deadline?: string }
    ): CapaAction | null => {
      const targetHypo = hypotheses.find((h) => h.id === hypothesisId);
      if (!targetHypo) return null;

      const missingItem = targetHypo.missingEvidence?.find((m) => m.id === missingEvidenceId);
      if (!missingItem) return null;

      const nextNum = 83 + capaActions.length;
      const newCode = `CAPA-2026-0${nextNum}`;
      const deadlineDate = options?.deadline || new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0];

      const newAction: CapaAction = {
        id: `capa-${Date.now()}`,
        code: newCode,
        title: `Investigate & Validate: ${missingItem.requiredRecord}`,
        incidentRef: targetHypo.incidentId === "inc-01" ? "INC-2026-1189" : "INC-2026-1184",
        incidentId: targetHypo.incidentId || "inc-01",
        investigationId: `inv-${targetHypo.incidentId || "inc-01"}`,
        hypothesisId: targetHypo.id,
        missingEvidenceRef: missingItem.id,
        stage: missingItem.targetSamplingPoint,
        type: "Corrective",
        priority: options?.priority || "P1 - Critical",
        status: "In_Progress",
        resolutionState: "RETEST_REQUIRED",
        owner: options?.owner || targetHypo.assignedInvestigator || "Tariqul Islam (Lead Chemist)",
        deadline: deadlineDate,
        notes: `Work order dispatched from Counter-Evidence Matrix. Purpose: ${missingItem.diagnosticPurpose}. Suggested Action: ${missingItem.suggestedAction}`,
        retestRequired: true,
        doeVerified: false,
        comparabilityCheck: {
          passed: false,
          parameterValid: true,
          unitCompatible: true,
          samplingPointMatched: true,
          reportingWindowValid: true,
          methodCompatible: true,
          sampleTypeMatched: true,
          metadataComplete: false,
          provenanceTraceable: false,
          limitApplicable: true,
          reasons: ["Work order active: awaiting laboratory bench retest and physical sampling execution."],
          checkedAt: new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
        },
      };

      // Add to CAPA actions
      setCapaActions((prev) => [newAction, ...prev]);

      // Update missing evidence item with assigned work order ID
      setHypotheses((prev) =>
        prev.map((h) => {
          if (h.id !== hypothesisId) return h;
          return {
            ...h,
            missingEvidence: (h.missingEvidence || []).map((m) =>
              m.id === missingEvidenceId ? { ...m, assignedWorkOrderId: newAction.id } : m
            ),
          };
        })
      );

      addToast({
        title: "Work Order Dispatched to Resolution Ledger",
        description: `${newCode} created for '${missingItem.parameter}'. Traceable to ${targetHypo.id.toUpperCase()}.`,
        type: "success",
      });

      return newAction;
    },
    [hypotheses, capaActions.length, addToast]
  );

  // Action: Create CAPA Work Order (Resolution)
  const createCapaAction = React.useCallback((actionData: Omit<CapaAction, "id" | "code">): CapaAction => {
    const nextNum = 83 + capaActions.length;
    const newCode = `CAPA-2026-0${nextNum}`;
    const newAction: CapaAction = {
      ...actionData,
      id: `capa-${Date.now()}`,
      code: newCode,
      resolutionState: actionData.resolutionState || "RETEST_REQUIRED",
    };

    setCapaActions((prev) => [newAction, ...prev]);

    // Link back to incident
    if (actionData.incidentId) {
      setIncidents((prev) =>
        prev.map((inc) => (inc.id === actionData.incidentId ? { ...inc, workOrderId: newAction.id, status: "corrective_action" } : inc))
      );
    }

    addToast({
      title: "Work Order Created",
      description: `${newCode} assigned to ${actionData.owner}.`,
      type: "success",
    });

    return newAction;
  }, [capaActions.length, addToast]);

  // Action: Update CAPA Status
  const updateCapaStatus = React.useCallback((id: string, status: CapaAction["status"], notes?: string) => {
    setCapaActions((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status, notes: notes || a.notes } : a))
    );

    addToast({
      title: "CAPA Work Order Updated",
      description: `Task transitioned to ${status.replace("_", " ")}.`,
      type: "info",
    });
  }, [addToast]);

  // Action: Record Scientific Retest (Five-State Scientific Resolution & Comparability Engine)
  const recordScientificRetest = React.useCallback(
    (
      capaId: string,
      testData: {
        parameter: string;
        value: number;
        unit: string;
        thresholdLimit: number;
        testedBy: string;
        samplingPoint?: string;
        method?: string;
        sampleType?: string;
        provenance?: EvidenceProvenance;
        reportingWindowValid?: boolean;
        methodCompatible?: boolean;
        sampleTypeMatched?: boolean;
        metadataComplete?: boolean;
        limitApplicable?: boolean;
        forceOutcome?: ScientificResolutionState;
      }
    ) => {
      const testedAtStr =
        new Date().toLocaleDateString("en-GB") + " " + new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) + " BST";

      // 8-Point Scientific Comparability Validation Engine
      const reasons: string[] = [];
      const isParamValid = Boolean(testData.parameter && testData.parameter.trim().length > 0);
      const isUnitCompatible = Boolean(testData.unit && ["mg/L", "pH", "m", "NTU", "µS/cm", "%", "% w/w"].includes(testData.unit));
      const isSamplingPointMatched = Boolean(testData.samplingPoint && testData.samplingPoint.trim().length > 0);
      const isReportingWindowValid = testData.reportingWindowValid !== false;
      const isMethodCompatible = testData.methodCompatible !== false;
      const isSampleTypeMatched = testData.sampleTypeMatched !== false;
      const isMetadataComplete = testData.metadataComplete !== false && Boolean(testData.testedBy);
      const isProvenanceTraceable = Boolean(testData.provenance && testData.provenance !== "UNVERIFIED_LOGBOOK");
      const isLimitApplicable = testData.limitApplicable !== false && testData.thresholdLimit > 0;

      if (!isReportingWindowValid) reasons.push("Reporting window mismatch: Sample collected outside permissible hydraulic retention window.");
      if (!isMethodCompatible) reasons.push("Method incompatibility: Field strip or uncalibrated probe cannot be paired with accredited bench standard.");
      if (!isSampleTypeMatched) reasons.push("Sample type mismatch: Single grab sample cannot replace 24h flow-weighted composite requirement.");
      if (!isMetadataComplete) reasons.push("Incomplete metadata: Missing accredited analyst signature or lab certification stamp.");
      if (!isProvenanceTraceable) reasons.push("Untraceable provenance: Measurement cannot be verified to calibrated bench register or tamper-evident Modbus log.");
      if (!isLimitApplicable) reasons.push("Missing statutory limit: Regulatory schedule does not define a standard bound for this context.");

      const isComparable =
        isParamValid &&
        isUnitCompatible &&
        isSamplingPointMatched &&
        isReportingWindowValid &&
        isMethodCompatible &&
        isSampleTypeMatched &&
        isMetadataComplete &&
        isLimitApplicable;

      // Determine 5-State Scientific Resolution
      let outcome: ScientificResolutionState = "RETEST_REQUIRED";

      if (testData.forceOutcome) {
        outcome = testData.forceOutcome;
      } else if (!isComparable) {
        outcome = "INCONCLUSIVE";
        reasons.push("Scientific Comparability Gate: Cannot assess true compliance due to sampling or metadata mismatch.");
      } else if (testData.value > testData.thresholdLimit) {
        outcome = "UNRESOLVED_DEVIATION";
        reasons.push(`Statutory Exceedance: Retest value (${testData.value} ${testData.unit}) breaches maximum allowed (${testData.thresholdLimit} ${testData.unit}).`);
      } else if (Math.abs(testData.value - testData.thresholdLimit) < 0.05 && testData.value >= testData.thresholdLimit * 0.98) {
        outcome = "NO_MATERIAL_CHANGE";
        reasons.push(`Marginal reading near threshold band (${testData.value} vs ${testData.thresholdLimit}); no statistically detectable material improvement.`);
      } else {
        outcome = "VERIFIED_IMPROVEMENT";
        reasons.push(`Compliant: Retest value (${testData.value} ${testData.unit}) confirms statutory compliance against limit (${testData.thresholdLimit} ${testData.unit}).`);
      }

      const isCompliant = outcome === "VERIFIED_IMPROVEMENT";

      const compCheck: ComparabilityCheckResult = {
        passed: isComparable && isCompliant,
        parameterValid: isParamValid,
        unitCompatible: isUnitCompatible,
        samplingPointMatched: isSamplingPointMatched,
        reportingWindowValid: isReportingWindowValid,
        methodCompatible: isMethodCompatible,
        sampleTypeMatched: isSampleTypeMatched,
        metadataComplete: isMetadataComplete,
        provenanceTraceable: isProvenanceTraceable,
        limitApplicable: isLimitApplicable,
        reasons,
        checkedAt: testedAtStr,
      };

      setCapaActions((prev) =>
        prev.map((act) => {
          if (act.id !== capaId) return act;
          return {
            ...act,
            resolutionState: outcome,
            status: outcome === "VERIFIED_IMPROVEMENT" ? "Pending_Signoff" : "In_Progress",
            blockedReason: outcome !== "VERIFIED_IMPROVEMENT" ? reasons[0] : undefined,
            comparabilityCheck: compCheck,
            retestResult: {
              testedAt: testedAtStr,
              parameter: testData.parameter,
              value: testData.value,
              unit: testData.unit,
              thresholdLimit: testData.thresholdLimit,
              compliant: isCompliant,
              testedBy: testData.testedBy,
              samplingPoint: testData.samplingPoint || act.stage,
              method: testData.method || "Standard Methods for Examination of Water and Wastewater",
              sampleType: testData.sampleType || "24h Flow Composite",
              provenance: testData.provenance || "VERIFIED_BENCH",
            },
          };
        })
      );

      // Update linked incident
      const targetCapa = capaActions.find((c) => c.id === capaId);
      if (targetCapa?.incidentId) {
        setIncidents((prev) =>
          prev.map((inc) => {
            if (inc.id !== targetCapa.incidentId) return inc;
            return {
              ...inc,
              retestStatus: outcome === "VERIFIED_IMPROVEMENT" ? "passed" : outcome === "UNRESOLVED_DEVIATION" ? "failed" : "pending",
              retestValue: `${testData.value} ${testData.unit} (${outcome.replace(/_/g, " ")})`,
              status: outcome === "VERIFIED_IMPROVEMENT" ? "resolved" : "corrective_action",
            };
          })
        );
      }

      // Toast feedback
      if (outcome === "VERIFIED_IMPROVEMENT") {
        addToast({
          title: "Scientific Retest: VERIFIED IMPROVEMENT",
          description: `${testData.parameter}: ${testData.value} ${testData.unit} passed 8-point comparability & statutory limit. Ready for DoE Sign-Off.`,
          type: "success",
        });
      } else if (outcome === "INCONCLUSIVE") {
        addToast({
          title: "Scientific Retest: INCONCLUSIVE",
          description: "Comparability Gate triggered: Incomparable sampling conditions or incomplete metadata.",
          type: "warning",
        });
      } else if (outcome === "UNRESOLVED_DEVIATION") {
        addToast({
          title: "Scientific Retest: UNRESOLVED DEVIATION",
          description: `Effluent still exceeds statutory bound (${testData.value} > ${testData.thresholdLimit} ${testData.unit}). Remediations must continue.`,
          type: "error",
        });
      } else {
        addToast({
          title: `Scientific Retest: ${outcome.replace(/_/g, " ")}`,
          description: reasons[0] || "Evaluation recorded in ledger.",
          type: "info",
        });
      }

      return { passed: isCompliant, resolutionState: outcome, reasons };
    },
    [capaActions, addToast]
  );

  // Action: Legacy recordRetest (routes to recordScientificRetest)
  const recordRetest = React.useCallback(
    (capaId: string, testResult: { parameter: string; value: number; unit: string; thresholdLimit: number; testedBy: string }) => {
      recordScientificRetest(capaId, {
        ...testResult,
        samplingPoint: "Discharge Outfall Station 01",
        method: "APHA 5220-B Standard Method",
        provenance: "VERIFIED_BENCH",
      });
    },
    [recordScientificRetest]
  );

  // Action: Sign Off DoE Attestation (Resolution Closure with Scientific Gatekeeper)
  const signOffDoeAttestation = React.useCallback(
    (capaId: string, officerName: string): boolean => {
      const targetCapa = capaActions.find((c) => c.id === capaId);
      if (!targetCapa) return false;

      // Scientific Closure Gatekeeper: Strictly block closure if state is not VERIFIED_IMPROVEMENT!
      if (targetCapa.resolutionState !== "VERIFIED_IMPROVEMENT") {
        const blockedMsg =
          targetCapa.resolutionState === "INCONCLUSIVE"
            ? "Closure Blocked: Retest is INCONCLUSIVE due to incomparable sampling conditions."
            : targetCapa.resolutionState === "UNRESOLVED_DEVIATION"
            ? "Closure Blocked: UNRESOLVED DEVIATION. Retest exceeds statutory effluent limits."
            : targetCapa.resolutionState === "NO_MATERIAL_CHANGE"
            ? "Closure Blocked: NO MATERIAL CHANGE demonstrated by corrective remediation."
            : "Closure Blocked: Laboratory retest is still REQUIRED before statutory sign-off.";

        addToast({
          title: "Statutory Closure Refused by Gatekeeper",
          description: blockedMsg,
          type: "error",
        });
        return false;
      }

      const closedStr =
        new Date().toLocaleDateString("en-GB") + " " + new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) + " BST";

      setCapaActions((prev) =>
        prev.map((act) => {
          if (act.id !== capaId) return act;
          return {
            ...act,
            doeVerified: true,
            status: "Completed",
            closedAt: closedStr,
          };
        })
      );

      // Mark incident as verified and closed
      if (targetCapa.incidentId) {
        setIncidents((prev) =>
          prev.map((inc) => {
            if (inc.id !== targetCapa.incidentId) return inc;
            return {
              ...inc,
              status: "verified",
              doeAttestationSigned: true,
              history: [
                ...(inc.history || []),
                {
                  timestamp: closedStr,
                  action: `Statutory Attestation Formally Signed & Sealed under Bangladesh ECR 2023 Schedule 12 by ${officerName}`,
                  actor: officerName,
                },
              ],
            };
          })
        );

        // Update plant summary
        setPlant((prev) => ({
          ...prev,
          activeIncidentsCount: Math.max(0, prev.activeIncidentsCount - 1),
          dischargeComplianceRate: 97.2,
          status: prev.activeIncidentsCount <= 1 ? "Normal Operations" : "Elevated Risk",
          statusLevel: prev.activeIncidentsCount <= 1 ? "normal" : "warning",
        }));
      }

      addToast({
        title: "DoE Statutory Attestation Sealed",
        description: `Incident & CAPA verified closed by ${officerName}. Certified under Bangladesh ECR 2023.`,
        type: "success",
      });

      return true;
    },
    [capaActions, addToast]
  );

  // Notifications
  const markNotificationRead = React.useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = React.useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    addToast({
      title: "All Notifications Cleared",
      description: "Marked all alarm notifications as reviewed.",
      type: "info",
    });
  }, [addToast]);

  // Global Search across entire application data
  const globalSearch = React.useCallback((query: string): GlobalSearchResult[] => {
    if (!query.trim()) return [];
    const q = query.toLowerCase().trim();
    const results: GlobalSearchResult[] = [];

    // Search Incidents
    incidents.forEach((inc) => {
      if (
        inc.incidentCode.toLowerCase().includes(q) ||
        inc.title.toLowerCase().includes(q) ||
        inc.parameterBreached.toLowerCase().includes(q) ||
        inc.stageName.toLowerCase().includes(q)
      ) {
        results.push({
          id: inc.id,
          category: "incident",
          title: `${inc.incidentCode}: ${inc.title}`,
          subtitle: `Stage: ${inc.stageName} • Parameter: ${inc.parameterBreached} (${inc.recordedValue})`,
          badge: inc.severity.toUpperCase(),
          badgeColor: inc.severity === "critical" ? "bg-[#FDF2F2] text-[#D45F5F]" : "bg-[#FEF9EE] text-[#D69A36]",
          url: `/incidents?id=${inc.id}`,
        });
      }
    });

    // Search Sensors
    sensors.forEach((s) => {
      if (s.tag.toLowerCase().includes(q) || s.parameter.toLowerCase().includes(q) || s.location.toLowerCase().includes(q)) {
        results.push({
          id: s.tag,
          category: "sensor",
          title: `${s.tag} — ${s.parameter}`,
          subtitle: `Location: ${s.location} • Value: ${s.currentValue} (${s.targetStandard})`,
          badge: s.driftStatus.replace("_", " "),
          badgeColor: s.driftStatus === "calibrated" ? "bg-[#EDF7F2] text-[#27845F]" : "bg-[#FEF9EE] text-[#D69A36]",
          url: `/data-studio?tag=${s.tag}`,
        });
      }
    });

    // Search Equipment & Stages
    stages.forEach((st) => {
      if (st.name.toLowerCase().includes(q) || st.keyMetricLabel.toLowerCase().includes(q)) {
        results.push({
          id: st.id,
          category: "equipment",
          title: `Stage 0${st.stepNumber}: ${st.name}`,
          subtitle: `${st.keyMetricLabel}: ${st.keyMetricValue} • HRT: ${st.retentionTimeHours}h`,
          badge: st.train,
          badgeColor: "bg-[#EAF2EF] text-[#174F49]",
          url: `/process-map?stage=${st.id}`,
        });
      }
    });

    // Search Work Orders (CAPA)
    capaActions.forEach((c) => {
      if (c.code.toLowerCase().includes(q) || c.title.toLowerCase().includes(q) || c.owner.toLowerCase().includes(q)) {
        results.push({
          id: c.id,
          category: "work_order",
          title: `${c.code}: ${c.title}`,
          subtitle: `Assignee: ${c.owner} • Status: ${c.status.replace("_", " ")} • Due: ${c.deadline}`,
          badge: c.priority,
          badgeColor: "bg-[#EFF6FA] text-[#438BB5]",
          url: `/resolution?capa=${c.id}`,
        });
      }
    });

    // Search Hypotheses
    hypotheses.forEach((h) => {
      const titleMatch = h.title.toLowerCase().includes(q);
      const domainMatch = (h.domain || "").toLowerCase().includes(q);
      const familyMatch = (h.family || "").toLowerCase().includes(q);
      const evidenceMatch = (h.primaryEvidence || "").toLowerCase().includes(q);

      if (titleMatch || domainMatch || familyMatch || evidenceMatch) {
        const displayStatus = h.state ? h.state.replace(/_/g, " ") : (h.status || "INVESTIGATING").toUpperCase();
        results.push({
          id: h.id,
          category: "hypothesis",
          title: `${h.id.toUpperCase()}: ${h.title}`,
          subtitle: `Family: ${h.family || h.domain || "Organic Response"} • State: ${displayStatus}`,
          badge: displayStatus,
          badgeColor:
            h.state === "POTENTIALLY_SUPPORTED" || h.status === "verified"
              ? "bg-[#EDF7F2] text-[#27845F]"
              : "bg-[#FEF9EE] text-[#D69A36]",
          url: `/investigation`,
        });
      }
    });

    return results;
  }, [incidents, sensors, stages, capaActions, hypotheses]);

  // Demo Reset
  const resetToDemoDefaults = React.useCallback(() => {
    if (typeof window !== "undefined") {
      Object.keys(window.localStorage)
        .filter((k) => k.startsWith(STORAGE_KEY_PREFIX))
        .forEach((k) => window.localStorage.removeItem(k));
    }
    setPlant(MOCK_PLANT);
    setKpis(MOCK_KPIS);
    setStages(MOCK_TREATMENT_STAGES);
    setIncidents(MOCK_INCIDENTS);
    setTelemetry24h(MOCK_TELEMETRY_24H);
    setNotifications(MOCK_NOTIFICATIONS);
    setSensors(MOCK_SENSORS);
    setBenchLogs(MOCK_BENCH_LOGS);
    setUploadedDatasets(MOCK_DATASETS);
    setBlackboxEvents(MOCK_BLACKBOX_EVENTS);
    setHypotheses(MOCK_HYPOTHESES);
    setCapaActions(MOCK_CAPA_ACTIONS);

    addToast({
      title: "Store Reset to Factory Baseline",
      description: "Restored all 7 modules to standard operational demo dataset.",
      type: "info",
    });
  }, [addToast]);

  const value = React.useMemo(() => ({
    plant,
    kpis,
    stages,
    incidents,
    telemetry24h,
    notifications,
    sensors,
    benchLogs,
    uploadedDatasets,
    blackboxEvents,
    hypotheses,
    capaActions,
    toasts,
    selectedIncidentId,
    selectedPlantId,
    selectedFindingId,
    activeTrain,
    isGlobalSearchOpen,
    setIsGlobalSearchOpen,
    setSelectedIncidentId,
    setSelectedPlantId,
    setSelectedFindingId,
    setActiveTrain,
    addToast,
    removeToast,
    refreshTelemetry,
    updatePumpState,
    createIncident,
    updateIncidentStatus,
    assignIncidentEngineer,
    logLabVerification,
    importDataset,
    deleteDataset,
    addHypothesis,
    updateHypothesisStatus,
    updateHypothesisState,
    addEvidenceToHypothesis,
    addMissingEvidenceToHypothesis,
    dispatchWorkOrderFromMissingEvidence,
    createCapaAction,
    updateCapaStatus,
    recordRetest,
    recordScientificRetest,
    signOffDoeAttestation,
    markNotificationRead,
    markAllNotificationsRead,
    globalSearch,
    resetToDemoDefaults,
  }), [
    plant,
    kpis,
    stages,
    incidents,
    telemetry24h,
    notifications,
    sensors,
    benchLogs,
    uploadedDatasets,
    blackboxEvents,
    hypotheses,
    capaActions,
    toasts,
    selectedIncidentId,
    selectedPlantId,
    selectedFindingId,
    activeTrain,
    isGlobalSearchOpen,
    addToast,
    removeToast,
    refreshTelemetry,
    updatePumpState,
    createIncident,
    updateIncidentStatus,
    assignIncidentEngineer,
    logLabVerification,
    importDataset,
    deleteDataset,
    addHypothesis,
    updateHypothesisStatus,
    updateHypothesisState,
    addEvidenceToHypothesis,
    addMissingEvidenceToHypothesis,
    dispatchWorkOrderFromMissingEvidence,
    createCapaAction,
    updateCapaStatus,
    recordRetest,
    recordScientificRetest,
    signOffDoeAttestation,
    markNotificationRead,
    markAllNotificationsRead,
    globalSearch,
    resetToDemoDefaults,
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppStore() {
  const context = React.useContext(AppContext);
  if (!context) {
    throw new Error("useAppStore must be used within an AppProvider");
  }
  return context;
}
