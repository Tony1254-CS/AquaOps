"use client";

import * as React from "react";
import Link from "next/link";
import {
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Scale,
  FlaskConical,
  Activity,
  ArrowRight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { evaluateComparison } from "@/lib/evidence/comparability";
import {
  checkRepeatedIdenticalValues,
  checkFlowAboveDesignCapacity,
  ValueSeriesEntry,
} from "@/lib/evidence/plausibility";
import {
  MeasurementRecord,
  SamplingPointId,
  SampleType,
  ParameterCode,
  MeasurementMethodId,
} from "@/lib/evidence/types";
import { cn } from "@/lib/utils";

type GateScenario =
  | "valid_drift"
  | "summer_do"
  | "period_mismatch"
  | "uncompensated_tds"
  | "frozen_sensor"
  | "flow_overload";

export function EvidenceGateView() {
  const [scenario, setScenario] = React.useState<GateScenario>("period_mismatch");

  // Dynamic parameters
  const [paramCode, setParamCode] = React.useState<ParameterCode>("COD");
  const [hoursLag, setHoursLag] = React.useState<number>(26.5);
  const [samplingPointA, setSamplingPointA] = React.useState<SamplingPointId>("EQ_INLET");
  const [samplingPointB, setSamplingPointB] = React.useState<SamplingPointId>("FINAL_OUTFALL");
  const [sampleTypeA, setSampleTypeA] = React.useState<SampleType>("GRAB");
  const [sampleTypeB, setSampleTypeB] = React.useState<SampleType>("COMPOSITE_24H");
  const [methodA, setMethodA] = React.useState<MeasurementMethodId>("ONLINE_UV_VIS_COD");
  const [methodB, setMethodB] = React.useState<MeasurementMethodId>("LAB_SM5220D_COD");
  const [valA, setValA] = React.useState<number>(1200.0);
  const [valB, setValB] = React.useState<number>(185.0);
  const [consecutiveValues, setConsecutiveValues] = React.useState<string>("1200.0, 1180.0, 1220.0");
  const [provenanceTag, setProvenanceTag] = React.useState<"REAL DATA" | "ILLUSTRATIVE DATA" | "SYNTHETIC EVENT DATA" | "SIMULATED EXTRACTION">("REAL DATA");

  // Load Preset Scenarios
  const handleSelectScenario = (scen: GateScenario) => {
    setScenario(scen);
    if (scen === "valid_drift") {
      setParamCode("COD");
      setHoursLag(0.5);
      setSamplingPointA("FINAL_OUTFALL");
      setSamplingPointB("FINAL_OUTFALL");
      setSampleTypeA("COMPOSITE_24H");
      setSampleTypeB("COMPOSITE_24H");
      setMethodA("ONLINE_UV_VIS_COD");
      setMethodB("LAB_SM5220D_COD");
      setValA(188.5);
      setValB(185.0);
      setConsecutiveValues("188.5, 182.1, 184.0");
      setProvenanceTag("REAL DATA");
    } else if (scen === "summer_do") {
      setParamCode("DO");
      setHoursLag(0.25); // 15 minutes lag
      setSamplingPointA("AERATION_BASIN");
      setSamplingPointB("AERATION_BASIN");
      setSampleTypeA("GRAB");
      setSampleTypeB("GRAB");
      setMethodA("ONLINE_OPTICAL_DO");
      setMethodB("LAB_WINKLER_DO");
      setValA(1.18);
      setValB(1.25);
      setConsecutiveValues("1.18, 1.20, 1.16, 1.19");
      setProvenanceTag("REAL DATA");
    } else if (scen === "uncompensated_tds") {
      setParamCode("TDS");
      setHoursLag(1.0);
      setSamplingPointA("FINAL_OUTFALL");
      setSamplingPointB("FINAL_OUTFALL");
      setSampleTypeA("COMPOSITE_24H");
      setSampleTypeB("COMPOSITE_24H");
      setMethodA("ONLINE_IR_TSS");
      setMethodB("LAB_SM2540D_TSS");
      setValA(2210.0);
      setValB(1740.0);
      setConsecutiveValues("2190.0, 2210.0, 2205.0");
      setProvenanceTag("REAL DATA");
    } else if (scen === "period_mismatch") {
      setParamCode("COD");
      setHoursLag(26.5); // Outside HRT window
      setSamplingPointA("EQ_INLET");
      setSamplingPointB("FINAL_OUTFALL");
      setSampleTypeA("GRAB");
      setSampleTypeB("COMPOSITE_24H");
      setMethodA("ONLINE_UV_VIS_COD");
      setMethodB("LAB_SM5220D_COD");
      setValA(1200.0);
      setValB(185.0);
      setConsecutiveValues("1200.0, 1180.0, 1220.0");
      setProvenanceTag("REAL DATA");
    } else if (scen === "frozen_sensor") {
      setParamCode("COD");
      setHoursLag(1.0);
      setSamplingPointA("FINAL_OUTFALL");
      setSamplingPointB("FINAL_OUTFALL");
      setSampleTypeA("COMPOSITE_24H");
      setSampleTypeB("COMPOSITE_24H");
      setMethodA("ONLINE_UV_VIS_COD");
      setMethodB("LAB_SM5220D_COD");
      setValA(188.5);
      setValB(188.5);
      setConsecutiveValues("188.5, 188.5, 188.5"); // Frozen identical values
      setProvenanceTag("SYNTHETIC EVENT DATA");
    } else if (scen === "flow_overload") {
      setParamCode("COD");
      setHoursLag(1.0);
      setSamplingPointA("EQ_INLET");
      setSamplingPointB("FINAL_OUTFALL");
      setSampleTypeA("GRAB");
      setSampleTypeB("COMPOSITE_24H");
      setMethodA("ONLINE_UV_VIS_COD");
      setMethodB("LAB_SM5220D_COD");
      setValA(1250.0);
      setValB(190.0);
      setConsecutiveValues("245.0, 252.0, 248.0"); // Exceeds nominal 208 m3/h
      setProvenanceTag("ILLUSTRATIVE DATA");
    }
  };

  // Run Comparability Check
  const currentUnit = paramCode === "PH" ? "pH" : paramCode === "COLOR" ? "Pt-Co" : "mg/L";
  const obsA: MeasurementRecord = {
    id: "obs-a",
    role: "ONLINE_SENSOR",
    parameter: paramCode,
    unit: currentUnit,
    value: valA,
    samplingPoint: samplingPointA,
    streamRole: samplingPointA === "EQ_INLET" ? "INFLUENT" : samplingPointA === "AERATION_BASIN" ? "INTERMEDIATE" : "EFFLUENT",
    sampleType: sampleTypeA,
    method: methodA,
    collectedAt: "2026-11-29T10:00:00Z",
    analystId: null,
    labAccreditation: null,
    calibrationCertificateId: "CAL-2026-001",
    sourceRef: "AIT-601",
    provenance: { kind: "MODBUS_REGISTER", registerRef: "REG-40012", tamperEvident: true },
  };

  const obsB: MeasurementRecord = {
    id: "obs-b",
    role: "LAB_BENCH",
    parameter: paramCode,
    unit: currentUnit,
    value: valB,
    samplingPoint: samplingPointB,
    streamRole: samplingPointB === "EQ_INLET" ? "INFLUENT" : samplingPointB === "AERATION_BASIN" ? "INTERMEDIATE" : "EFFLUENT",
    sampleType: sampleTypeB,
    method: methodB,
    collectedAt: new Date(new Date("2026-11-29T10:00:00Z").getTime() + hoursLag * 3600000).toISOString(),
    analystId: "TECH-014",
    labAccreditation: "ISO/IEC 17025",
    calibrationCertificateId: null,
    sourceRef: "Folio #412",
    provenance: { kind: "LAB_LOG", registerId: "LAB-LOG-2026-881", approved: true },
  };

  const compResult = evaluateComparison({
    kind: samplingPointA === samplingPointB ? "SENSOR_VS_LAB_BENCHMARK" : "REMOVAL_EFFICIENCY",
    a: obsA,
    b: obsB,
  });

  // Run Plausibility Check on consecutive series
  const seriesVals = consecutiveValues
    .split(",")
    .map((s) => parseFloat(s.trim()))
    .filter((n) => !isNaN(n));

  const seriesEntries: ValueSeriesEntry[] = seriesVals.map((v, i) => ({
    sensorTag: "AIT-601",
    value: v,
    observedAt: new Date(new Date("2026-11-29T10:00:00Z").getTime() - (seriesVals.length - i) * 3600000).toISOString(),
    ref: `val-${i + 1}`,
  }));

  const p1Flag = checkRepeatedIdenticalValues(seriesEntries);
  const p2Flag = scenario === "flow_overload" ? checkFlowAboveDesignCapacity(245.0) : null;

  const plausibilityFailed = p1Flag.status === "FLAGGED" || p2Flag?.status === "FLAGGED";
  const plausibilityWarnings = [
    ...(p1Flag.status === "FLAGGED" ? [p1Flag.reason] : []),
    ...(p2Flag?.status === "FLAGGED" ? [p2Flag.reason] : []),
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-xl border border-[var(--workspace-accent)] bg-[var(--workspace-soft)] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-[var(--workspace-accent)]" />
            <h3 className="text-sm font-bold uppercase tracking-wide text-[var(--workspace-ink)]">
              Scientific Evidence Gate & Plausibility Validation Engine
            </h3>
            <Badge variant="neutral" className="bg-[var(--workspace-surface)] text-[var(--workspace-ink)] border-[var(--workspace-accent)] text-[12px]">
              Prompt 01 P0 Architecture
            </Badge>
          </div>
          <p className="text-sm text-[var(--workspace-text)] leading-relaxed">
            Deterministic 8-point comparability verification preventing scientifically invalid calculations (e.g. reporting period mismatch, incompatible methods, frozen telemetry).
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Badge
            variant="neutral"
            className={cn(
              "text-[12px] font-mono",
              provenanceTag === "REAL DATA"
                ? "bg-[var(--workspace-soft)] text-[var(--workspace-success)] border-[var(--workspace-success)]"
                : "bg-[#FEF9EE] text-[var(--workspace-warning)] border-[var(--workspace-warning)]"
            )}
          >
            PROVENANCE: {provenanceTag}
          </Badge>
        </div>
      </div>

      {/* Preset Demonstration Scenarios (Including Phase 01 Findings) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {[
          {
            id: "valid_drift",
            title: "1. Valid Compliance Retest",
            desc: "Online UV-Vis vs bench titration at outfall within 30 min window.",
            expected: "COMPARABLE (-3.5 mg/L)",
            variant: "emerald",
          },
          {
            id: "summer_do",
            title: "2. Finding 01: Summer DO Baseline",
            desc: "Basin 02 optical DO vs bench Winkler titration at 36.2°C mixed liquor.",
            expected: "COMPARABLE (-0.07 mg/L)",
            variant: "emerald",
          },
          {
            id: "uncompensated_tds",
            title: "3. Finding 04: Uncompensated TDS",
            desc: "Submerged TDS probe thermal drift (r > 0.997). Method unapproved.",
            expected: "BLOCKED (R5 Method)",
            variant: "red",
          },
          {
            id: "period_mismatch",
            title: "4. Reporting Window Mismatch",
            desc: "Raw intake grab vs outfall composite outside HRT window (26.5h lag).",
            expected: "Cannot Compare Yet",
            variant: "red",
          },
          {
            id: "frozen_sensor",
            title: "5. Plausibility Failure (P1)",
            desc: "Repeated identical readouts (188.5, 188.5, 188.5). Frozen probe.",
            expected: "Frozen Sensor Alarm",
            variant: "amber",
          },
          {
            id: "flow_overload",
            title: "6. Capacity Breach (P2)",
            desc: "Hydraulic flow rate (245 m³/h) exceeds plant derived capacity (208.3 m³/h).",
            expected: "Hydraulic Surge Flag",
            variant: "amber",
          },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => handleSelectScenario(item.id as typeof scenario)}
            className={cn(
              "p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between gap-2 shadow-xs",
              scenario === item.id
                ? "border-[var(--workspace-ink)] bg-[var(--workspace-surface)] ring-2 ring-[var(--workspace-accent)]/40"
                : "border-[var(--workspace-border)] bg-[var(--workspace-surface)] hover:border-[var(--workspace-accent)]"
            )}
          >
            <div>
              <span className="font-bold text-sm text-[var(--workspace-ink)] block">{item.title}</span>
              <p className="text-[12px] text-[var(--workspace-muted)] mt-1 leading-snug">{item.desc}</p>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[#F0F4F2] w-full text-[12px] font-mono">
              <span className="text-[var(--workspace-muted)]">Outcome:</span>
              <span
                className={cn(
                  "font-bold px-1.5 py-0.5 rounded",
                  item.variant === "emerald"
                    ? "bg-[var(--workspace-soft)] text-[var(--workspace-success)]"
                    : item.variant === "amber"
                    ? "bg-[#FEF9EE] text-[var(--workspace-warning)]"
                    : "bg-[#FDF2F2] text-[var(--workspace-danger)]"
                )}
              >
                {item.expected}
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Interactive Verification Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Input Observation Pair */}
        <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-4 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#F0F4F2] pb-2">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[var(--workspace-ink)] flex items-center gap-1.5">
              <FlaskConical className="h-4 w-4 text-[var(--workspace-accent)]" />
              Candidate Observations
            </h4>
            <span className="text-[12px] font-mono text-[var(--workspace-muted)]">Pair Under Audit</span>
          </div>

          {/* Observation A */}
          <div className="p-3 rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-canvas)] space-y-1.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[var(--workspace-ink)]">Observation A (Transmitter)</span>
              <Badge variant="neutral" className="bg-[var(--workspace-surface)] text-[12px]">
                {obsA.method}
              </Badge>
            </div>
            <div className="font-mono text-[12px] space-y-1 text-[var(--workspace-text)]">
              <div>Parameter: <span className="font-semibold">{obsA.parameter}</span> ({obsA.value} {obsA.unit})</div>
              <div>Sampling: <span>{obsA.samplingPoint}</span> ({obsA.sampleType})</div>
              <div>Timestamp: <span className="text-[var(--workspace-muted)]">{obsA.collectedAt?.slice(0, 16)}</span></div>
            </div>
          </div>

          {/* Observation B */}
          <div className="p-3 rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-canvas)] space-y-1.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[var(--workspace-ink)]">Observation B (Bench / Comparator)</span>
              <Badge variant="neutral" className="bg-[var(--workspace-surface)] text-[12px]">
                {obsB.method}
              </Badge>
            </div>
            <div className="font-mono text-[12px] space-y-1 text-[var(--workspace-text)]">
              <div>Parameter: <span className="font-semibold">{obsB.parameter}</span> ({obsB.value} {obsB.unit})</div>
              <div>Sampling: <span>{obsB.samplingPoint}</span> ({obsB.sampleType})</div>
              <div>Timestamp: <span className="text-[var(--workspace-muted)]">{obsB.collectedAt?.slice(0, 16)}</span> (+{hoursLag}h)</div>
            </div>
          </div>

          {/* Plausibility Series String */}
          <div className="space-y-1.5 text-sm">
            <label className="font-bold text-[var(--workspace-ink)] block">Consecutive Telemetry Readings:</label>
            <input
              type="text"
              value={consecutiveValues}
              onChange={(e) => setConsecutiveValues(e.target.value)}
              className="w-full font-mono text-sm p-2 rounded border border-[var(--workspace-border)] bg-[var(--workspace-surface)]"
              placeholder="e.g. 188.5, 188.5, 188.5"
            />
            <span className="text-[12px] text-[var(--workspace-muted)]">Simulate repeated identical values or flow surges</span>
          </div>
        </div>

        {/* Middle Column: 8-Point Deterministic Checklist */}
        <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-[#F0F4F2] pb-2">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[var(--workspace-ink)] flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[var(--workspace-success)]" />
              8-Point Comparability Engine
            </h4>
            <span className="text-[12px] font-mono text-[var(--workspace-muted)]">ISO / APHA Standard</span>
          </div>

          <div className="space-y-2 text-sm">
            {compResult.ruleResults.map((r) => {
              const isPass = r.passed;
              return (
                <div
                  key={r.ruleId}
                  className={cn(
                    "p-2 rounded-lg border flex items-center justify-between text-[12px]",
                    isPass
                      ? "border-[#C5E6D6] bg-[var(--workspace-soft)]/50 text-[var(--workspace-ink)]"
                      : "border-[#FAD2D2] bg-[#FDF2F2] text-[var(--workspace-danger)]"
                  )}
                >
                  <div className="space-y-0.5">
                    <span className="font-bold block">{r.ruleName}</span>
                    <span className="text-[12px] text-[var(--workspace-muted)] font-mono leading-tight block">
                      {isPass ? "Passed criteria" : r.reason}
                    </span>
                  </div>
                  <span
                    className={cn(
                      "font-mono font-bold text-[12px] px-1.5 py-0.5 rounded shrink-0 ml-2",
                      isPass ? "bg-[var(--workspace-success)] text-white" : "bg-[var(--workspace-danger)] text-white"
                    )}
                  >
                    {isPass ? "PASS" : "FAIL"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Gatekeeper Verdict & Plausibility Verdict */}
        <div className="space-y-4">
          {/* Gatekeeper Decision Card */}
          <div
            className={cn(
              "rounded-xl border p-5 shadow-sm space-y-3",
              compResult.outcome === "COMPARABLE"
                ? "border-[var(--workspace-success)] bg-[var(--workspace-soft)]"
                : "border-[var(--workspace-danger)] bg-[#FDF2F2]"
            )}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-wider text-[var(--workspace-muted)]">
                Evidence Gate Verdict
              </span>
              <Badge
                variant="neutral"
                className={cn(
                  "font-bold text-sm font-mono",
                  compResult.outcome === "COMPARABLE"
                    ? "bg-[var(--workspace-success)] text-white"
                    : "bg-[var(--workspace-danger)] text-white"
                )}
              >
                {compResult.outcome === "COMPARABLE" ? "PERMITTED" : "BLOCKED"}
              </Badge>
            </div>

            <div className="text-xl font-bold font-mono">
              {compResult.outcome === "COMPARABLE" ? (
                <span className="text-[var(--workspace-success)] flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5" />
                  Calculable Benchmark
                </span>
              ) : (
                <span className="text-[var(--workspace-danger)] flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5" />
                  Cannot Compare Yet
                </span>
              )}
            </div>

            {compResult.computedValue && (
              <div className="p-3 rounded-lg bg-[var(--workspace-surface)] border border-[#C5E6D6] font-mono text-sm">
                <span className="text-[var(--workspace-muted)]">{compResult.computedValue.label}:</span>{" "}
                <span className="font-bold text-[var(--workspace-ink)]">
                  {compResult.computedValue.value} {compResult.computedValue.unit}
                </span>
                <span className="text-[12px] text-[var(--workspace-muted)] block mt-0.5">
                  Formula: {compResult.computedValue.formula}
                </span>
              </div>
            )}

            {compResult.valueBlockedReason && (
              <div className="space-y-1">
                <span className="text-[12px] font-bold text-[#991B1B]">Blocked Reason:</span>
                <p className="text-[12px] text-[#991B1B] leading-relaxed">
                  {compResult.valueBlockedReason}
                </p>
              </div>
            )}

            {/* Direct CTA into Screen 03 (Counter-Evidence Workbench) */}
            <div className="pt-2 border-t border-[var(--workspace-border)]/60">
              <Link
                href="/investigation?incidentId=inc-01"
                className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg bg-[var(--workspace-ink)] text-white text-sm font-semibold hover:bg-[#1E6B60] transition-colors shadow-xs"
              >
                <span>Open investigation</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <p className="text-[12px] text-[var(--workspace-muted)] text-center mt-1.5">
                Feeds vetted evidence into Family 01–03 hypothesis evaluation.
              </p>
            </div>
          </div>

          {/* Plausibility Verdict Card */}
          <div className="rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-4 shadow-xs space-y-2">
            <div className="flex items-center justify-between border-b border-[#F0F4F2] pb-2">
              <h5 className="text-sm font-bold uppercase text-[var(--workspace-ink)] flex items-center gap-1.5">
                <Activity className="h-4 w-4 text-[var(--workspace-accent)]" />
                Statistical Plausibility Assessment
              </h5>
              <span className="text-[12px] font-mono text-[var(--workspace-muted)]">P1 / P2 Rules</span>
            </div>

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-[var(--workspace-muted)]">Series Assessed:</span>
                <span className="font-mono font-bold text-[var(--workspace-text)]">[{consecutiveValues}]</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[var(--workspace-muted)]">Plausibility Status:</span>
                <span
                  className={cn(
                    "font-bold text-[12px] px-2 py-0.5 rounded",
                    !plausibilityFailed
                      ? "bg-[var(--workspace-soft)] text-[var(--workspace-success)]"
                      : "bg-[#FDF2F2] text-[var(--workspace-danger)]"
                  )}
                >
                  {!plausibilityFailed ? "PLAUSIBLE" : "FLAGGED"}
                </span>
              </div>

              {plausibilityWarnings.length > 0 && (
                <div className="p-2.5 rounded-lg border border-[#FAD2D2] bg-[#FDF2F2] text-[12px] text-[var(--workspace-danger)] space-y-1">
                  <span className="font-bold flex items-center gap-1">
                    <AlertTriangle className="h-3.5 w-3.5" /> Verification Flag:
                  </span>
                  <div>{plausibilityWarnings.join("; ")}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
