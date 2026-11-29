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
  activeTrain: "All" | "Train A" | "Train B";
  isGlobalSearchOpen: boolean;

  // Actions
  setIsGlobalSearchOpen: (open: boolean) => void;
  setSelectedIncidentId: (id: string | null) => void;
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
  addHypothesis: (hypo: Omit<Hypothesis, "id" | "supportingEvidence" | "contradictingEvidence">) => Hypothesis;
  updateHypothesisStatus: (id: string, status: "verified" | "investigating" | "disproven") => void;
  createCapaAction: (action: Omit<CapaAction, "id" | "code">) => CapaAction;
  updateCapaStatus: (id: string, status: CapaAction["status"], notes?: string) => void;
  recordRetest: (capaId: string, testResult: { parameter: string; value: number; unit: string; thresholdLimit: number; testedBy: string }) => void;
  signOffDoeAttestation: (capaId: string, officerName: string) => void;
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
  const [selectedIncidentId, setSelectedIncidentId] = React.useState<string | null>("inc-01");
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
      } catch {
        // Fallback to defaults
      } finally {
        hasHydratedRef.current = true;
      }
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  // Synchronize state changes to localStorage only AFTER hydration has occurred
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
  const addHypothesis = React.useCallback((hypoData: Omit<Hypothesis, "id" | "supportingEvidence" | "contradictingEvidence">): Hypothesis => {
    const nextId = `hyp-0${hypotheses.length + 1}`;
    const newHypo: Hypothesis = {
      ...hypoData,
      id: nextId,
      supportingEvidence: [],
      contradictingEvidence: [],
    };

    setHypotheses((prev) => [newHypo, ...prev]);

    addToast({
      title: "Hypothesis Added",
      description: `Causal branch ${nextId.toUpperCase()} linked to incident investigation.`,
      type: "success",
    });

    return newHypo;
  }, [hypotheses.length, addToast]);

  // Action: Update Hypothesis Status
  const updateHypothesisStatus = React.useCallback((id: string, status: "verified" | "investigating" | "disproven") => {
    setHypotheses((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        const newLikelihood = status === "verified" ? 100 : status === "disproven" ? 5 : 50;
        return { ...h, status, likelihood: newLikelihood };
      })
    );

    addToast({
      title: "Hypothesis Updated",
      description: `Hypothesis ${id.toUpperCase()} marked as ${status.toUpperCase()}.`,
      type: status === "verified" ? "success" : "info",
    });
  }, [addToast]);

  // Action: Create CAPA Work Order (Resolution)
  const createCapaAction = React.useCallback((actionData: Omit<CapaAction, "id" | "code">): CapaAction => {
    const nextNum = 83 + capaActions.length;
    const newCode = `CAPA-2026-0${nextNum}`;
    const newAction: CapaAction = {
      ...actionData,
      id: `capa-${Date.now()}`,
      code: newCode,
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

  // Action: Record Retest Verification (Resolution Gatekeeper)
  const recordRetest = React.useCallback((
    capaId: string,
    testResult: { parameter: string; value: number; unit: string; thresholdLimit: number; testedBy: string }
  ) => {
    const isCompliant = testResult.value <= testResult.thresholdLimit;
    const testedAtStr = new Date().toLocaleDateString("en-GB") + " " + new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) + " BST";

    setCapaActions((prev) =>
      prev.map((act) => {
        if (act.id !== capaId) return act;
        return {
          ...act,
          retestResult: {
            testedAt: testedAtStr,
            parameter: testResult.parameter,
            value: testResult.value,
            unit: testResult.unit,
            thresholdLimit: testResult.thresholdLimit,
            compliant: isCompliant,
            testedBy: testResult.testedBy,
          },
          status: isCompliant ? "Pending_Signoff" : "In_Progress",
        };
      })
    );

    // Update linked incident retest status
    const targetCapa = capaActions.find((c) => c.id === capaId);
    if (targetCapa?.incidentId) {
      setIncidents((prev) =>
        prev.map((inc) => {
          if (inc.id !== targetCapa.incidentId) return inc;
          return {
            ...inc,
            retestStatus: isCompliant ? "passed" : "failed",
            retestValue: `${testResult.value} ${testResult.unit} (${isCompliant ? "Compliant" : "Breach"})`,
            status: isCompliant ? "resolved" : "corrective_action",
          };
        })
      );
    }

    if (isCompliant) {
      addToast({
        title: "Retest PASSED — Ready for DoE Sign-Off",
        description: `${testResult.parameter}: ${testResult.value} ${testResult.unit} meets statutory limit (${testResult.thresholdLimit}).`,
        type: "success",
      });
    } else {
      addToast({
        title: "Retest FAILED Statutory Limit",
        description: `${testResult.parameter}: ${testResult.value} ${testResult.unit} exceeds limit (${testResult.thresholdLimit}). Remedial action must continue.`,
        type: "error",
      });
    }
  }, [capaActions, addToast]);

  // Action: Sign Off DoE Attestation (Resolution Closure)
  const signOffDoeAttestation = React.useCallback((capaId: string, officerName: string) => {
    const closedStr = new Date().toLocaleDateString("en-GB") + " " + new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) + " BST";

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

    // Mark incident as verified and closed!
    const targetCapa = capaActions.find((c) => c.id === capaId);
    if (targetCapa?.incidentId) {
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
                action: `Statutory Attestation Signed & Locked under Bangladesh ECR 2023 by ${officerName}`,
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
        dischargeComplianceRate: 96.8,
        status: prev.activeIncidentsCount <= 1 ? "Normal Operations" : "Elevated Risk",
        statusLevel: prev.activeIncidentsCount <= 1 ? "normal" : "warning",
      }));
    }

    addToast({
      title: "DoE Statutory Attestation Locked",
      description: `Incident and CAPA verified closed by ${officerName}. Compliance index updated to 96.8%.`,
      type: "success",
    });
  }, [capaActions, addToast]);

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
      if (h.title.toLowerCase().includes(q) || h.domain.toLowerCase().includes(q) || h.primaryEvidence.toLowerCase().includes(q)) {
        results.push({
          id: h.id,
          category: "hypothesis",
          title: `${h.id.toUpperCase()}: ${h.title}`,
          subtitle: `Domain: ${h.domain} • Certainty: ${h.likelihood}%`,
          badge: h.status.toUpperCase(),
          badgeColor: h.status === "verified" ? "bg-[#EDF7F2] text-[#27845F]" : "bg-[#FEF9EE] text-[#D69A36]",
          url: `/investigation?hypo=${h.id}`,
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
    activeTrain,
    isGlobalSearchOpen,
    setIsGlobalSearchOpen,
    setSelectedIncidentId,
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
    createCapaAction,
    updateCapaStatus,
    recordRetest,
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
    createCapaAction,
    updateCapaStatus,
    recordRetest,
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
