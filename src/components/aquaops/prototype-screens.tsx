"use client";

import Link from "next/link";
import * as React from "react";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleDashed,
  Clock3,
  Database,
  FileCheck2,
  FileText,
  FlaskConical,
  Info,
  LockKeyhole,
  Microscope,
  RotateCcw,
  ShieldCheck,
  Waves,
  X,
} from "lucide-react";

const cx = (...values: Array<string | false | undefined>) => values.filter(Boolean).join(" ");

function Eyebrow({ children, number }: { children: React.ReactNode; number?: string }) {
  return <div className="eyebrow"><span>{number ?? "A Q U A O P S"}</span><i />{children}</div>;
}

function ScreenHeading({ index, eyebrow, title, description }: { index: string; eyebrow: string; title: string; description: string }) {
  return (
    <div className="screen-heading">
      <Eyebrow number={index}>{eyebrow}</Eyebrow>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}

function StepLink({ href, children, quiet = false }: { href: string; children: React.ReactNode; quiet?: boolean }) {
  return <Link className={cx("step-link", quiet && "step-link-quiet")} href={href}>{children}<ArrowRight size={15} /></Link>;
}

function GlassDrop() {
  return (
    <div className="glass-drop-scene" aria-label="Illustration of a connected wastewater treatment process">
      <div className="drop-orbit orbit-one" /><div className="drop-orbit orbit-two" />
      <div className="drop-sphere"><div className="drop-surface" /><div className="drop-highlight" /><div className="drop-core" /></div>
      <span className="scene-coordinate coordinate-top">23°49&apos; N&nbsp;&nbsp; 90°24&apos; E</span>
      <span className="scene-coordinate coordinate-bottom">ETP / PROCESS SYSTEMS</span>
      <span className="scene-crosshair crosshair-a">+</span><span className="scene-crosshair crosshair-b">+</span>
      <div className="scene-glass-label"><span className="scene-label-dot" /><span>ONE TRACEABLE FLOW</span><ArrowUpRight size={12} /></div>
    </div>
  );
}

function TreatmentFlow() {
  const units = ["Influent", "Biological", "Clarifier", "Effluent"];
  return (
    <div className="treatment-flow" aria-label="Collect, validate, investigate, verify">
      {units.map((unit, index) => (
        <React.Fragment key={unit}>
          <div className="flow-unit">
            <div className={cx("flow-vessel", `flow-vessel-${index + 1}`)}><span className="flow-water" /><span className="flow-glint" />{index === 1 && <span className="flow-bubbles"><i /><i /><i /></span>}</div>
            <span className="flow-unit-label">{unit}</span>
          </div>
          {index < units.length - 1 && <div className="flow-connector"><span /></div>}
        </React.Fragment>
      ))}
    </div>
  );
}

export function OverviewScreen() {
  return (
    <div className="screen screen-overview">
      <div className="overview-hero">
        <div className="overview-hero-copy">
          <Eyebrow>TEXTILE ETP INVESTIGATION</Eyebrow>
          <h1>Make every<br /><em>finding</em> traceable.</h1>
          <p className="hero-description">AquaOps brings scattered plant records into one clear investigation, so an unusual reading leads to a better question—not a guess.</p>
          <div className="hero-actions"><StepLink href="/investigation">Explore the sample case</StepLink><StepLink href="/data-studio" quiet>Review the evidence gate</StepLink></div>
          <div className="hero-footnote"><span className="mini-lock"><LockKeyhole size={12} /></span> Human-reviewed · Source-linked · No autonomous diagnosis</div>
        </div>
        <GlassDrop />
        <div className="hero-index"><span>01</span><i />04</div>
      </div>

      <div className="flow-intro"><div><Eyebrow>THE OPERATING IDEA</Eyebrow><h2>Evidence first. <em>Closure last.</em></h2></div><p>A finding moves through four visible checks. Each step preserves where a value came from—and what it can support.</p></div>
      <div className="flow-panel"><TreatmentFlow /><div className="flow-bottom"><span>RECORD → CONTEXT → QUESTION → REVIEW</span><span>One connected operator journey</span></div></div>

      <div className="overview-lower-grid">
        <section className="case-preview-card">
          <div className="section-card-head"><div><Eyebrow>DEMO CASE / 01</Eyebrow><h3>A reading is a starting point.</h3></div><span className="status-pill status-pill-amber"><span />Illustrative scenario</span></div>
          <div className="case-preview-body"><div className="case-icon"><Activity size={20} strokeWidth={1.5} /></div><div><p className="case-lead">Effluent COD sits outside a selected plant’s historical range.</p><p className="muted-copy">Before investigating why, AquaOps asks whether the sample and reference can be compared.</p></div><StepLink href="/data-studio">See the evidence check</StepLink></div>
          <div className="case-preview-foot"><span><CircleDashed size={13} /> No root cause asserted</span><span><ShieldCheck size={13} /> Retest required for closure</span></div>
        </section>

        <section className="research-card">
          <div className="section-card-head"><div><Eyebrow>WHY THIS MATTERS</Eyebrow><h3>A real operating challenge.</h3></div><BookOpen size={18} className="subtle-icon" /></div>
          <p className="research-copy">A 2025 study sampled effluent from <strong>14 textile factories</strong> in Bangladesh. Reported outlet COD ranged from <strong>15–210 mg/L</strong>—a study range, not a national compliance rate.</p>
          <a href="https://doi.org/10.1039/D5RA05917H" target="_blank" rel="noreferrer" className="source-link">Sayam et al. · RSC Advances, 2025 <ArrowUpRight size={13} /></a>
          <div className="source-note"><Info size={13} /> Published results inform the context; the demo scenario below is fictional.</div>
        </section>
      </div>

      <section className="data-source-strip"><div className="source-strip-icon"><Database size={17} /></div><div><span className="data-source-label">PUBLIC DATASET IN THE CONCEPT</span><p>Three anonymised treatment plants <i>·</i> 144 monthly records <i>·</i> Jan 2022—Dec 2025</p></div><a href="https://doi.org/10.17632/t48gky2cn7.1" target="_blank" rel="noreferrer">Mendeley Data · CC BY 4.0 <ArrowUpRight size={13} /></a></section>

      <div className="overview-next"><span>THE NEXT QUESTION</span><strong>Is this a trustworthy comparison?</strong><StepLink href="/data-studio">Open evidence gate</StepLink></div>
    </div>
  );
}

type RecordItem = { key: string; parameter: string; point: string; period: string; method: string; source: string; state: "eligible" | "blocked" | "review" };
const records: RecordItem[] = [
  { key: "OBS–014", parameter: "Effluent COD", point: "Final effluent", period: "May 2024", method: "Lab report · method noted", source: "Example record · simulated", state: "review" },
  { key: "REF–009", parameter: "Historical COD range", point: "Final effluent", period: "Jan 2022—Apr 2024", method: "Monthly summaries", source: "Plant-specific baseline", state: "eligible" },
  { key: "OBS–015", parameter: "Influent COD", point: "ETP inlet", period: "May 2024", method: "Lab report · method noted", source: "Example record · simulated", state: "blocked" },
];

export function EvidenceScreen() {
  const [selected, setSelected] = React.useState(records[0]);
  const [checked, setChecked] = React.useState(false);
  const [notice, setNotice] = React.useState(false);
  const statusText = selected.state === "eligible" ? "Comparable for review" : selected.state === "blocked" ? "Not comparable" : "Review required";
  return (
    <div className="screen">
      <ScreenHeading index="01 / 04" eyebrow="EVIDENCE GATE" title="Can these records be compared?" description="AquaOps checks the sample context before it lets a value support an investigation. Missing context stays visible." />
      <div className="screen-action-row"><span className="source-tag"><Database size={13} /> ILLUSTRATIVE RECORD SET · NO FILE IMPORTED</span><button className="text-button" onClick={() => { setSelected(records[0]); setChecked(false); setNotice(false); }}><RotateCcw size={14} /> Reset example</button></div>

      <div className="evidence-layout">
        <section className="panel records-panel">
          <div className="panel-heading"><div><span className="panel-kicker">01 — OBSERVATIONS</span><h2>Selected records</h2></div><span className="quiet-count">03 records</span></div>
          <div className="record-list" role="group" aria-label="Choose a sample record">
            {records.map((record) => <button key={record.key} onClick={() => { setSelected(record); setChecked(false); setNotice(false); }} aria-pressed={selected.key === record.key} className={cx("record-row", selected.key === record.key && "record-row-selected")}>
              <span className="record-marker">{record.state === "eligible" ? <Check size={14} /> : record.state === "blocked" ? <X size={14} /> : <Clock3 size={14} />}</span><span className="record-main"><strong>{record.parameter}</strong><small>{record.point} <i>·</i> {record.period}</small></span><span className={cx("record-state", `record-state-${record.state}`)}>{record.state === "eligible" ? "Eligible" : record.state === "blocked" ? "Blocked" : "Review"}</span>
            </button>)}
          </div>
          <div className="record-source-note"><FileText size={14} /><span><strong>{selected.key}</strong> · {selected.source}</span></div>
          <div className="record-detail"><span className="detail-label">METHOD & PERIOD</span><span>{selected.method}</span><span className="detail-label">SAMPLE POINT</span><span>{selected.point}</span></div>
        </section>

        <section className="panel gate-panel">
          <div className="panel-heading"><div><span className="panel-kicker">02 — COMPARABILITY CHECK</span><h2>Context before calculation</h2></div><span className="gate-symbol"><FlaskConical size={17} /></span></div>
          <div className="gate-checks">
            <GateCheck label="Parameter & unit" detail="COD · mg/L" state="present" />
            <GateCheck label="Sampling point" detail={selected.point} state={selected.point === "ETP inlet" ? "mismatch" : "present"} />
            <GateCheck label="Reporting period" detail={selected.period} state={selected.state === "review" ? "review" : "present"} />
            <GateCheck label="Method & sample type" detail={selected.method} state={selected.state === "eligible" ? "present" : "review"} />
            <GateCheck label="Source provenance" detail={selected.source} state={selected.state === "eligible" ? "present" : "review"} />
          </div>
          <div className={cx("gate-result", checked && selected.state === "eligible" && "gate-result-good", checked && selected.state !== "eligible" && "gate-result-blocked")}>
            <div className="gate-result-icon">{checked ? selected.state === "eligible" ? <CheckCircle2 size={18} /> : <LockKeyhole size={17} /> : <Info size={17} />}</div>
            <div><strong>{checked ? statusText : "No result until context is reviewed"}</strong><p>{checked ? selected.state === "eligible" ? "This record can enter an engineer-reviewed investigation. This is not a compliance decision." : selected.state === "blocked" ? "The sampling point differs. Paired calculations are blocked until the points are resolved." : "The illustrative record needs a reviewer to confirm its method and period." : "Select a record and inspect each field. AquaOps fails closed when a required fact is missing."}</p></div>
          </div>
          <button className="primary-button" onClick={() => { setChecked(true); setNotice(true); }}>{notice ? "Check again" : "Run comparability check"}<ArrowRight size={15} /></button>
          <p className="panel-footnote"><LockKeyhole size={12} /> No interpolation. No silent unit conversion. No green status for missing evidence.</p>
        </section>
      </div>
      <div className="screen-bottom-rail"><span><strong>Current record:</strong> {statusText}</span><StepLink href="/investigation">Continue to investigation</StepLink></div>
    </div>
  );
}

function GateCheck({ label, detail, state }: { label: string; detail: string; state: "present" | "mismatch" | "review" }) {
  return <div className="gate-check"><span className={cx("gate-check-icon", `gate-check-${state}`)}>{state === "present" ? <Check size={13} /> : state === "mismatch" ? <X size={13} /> : <Clock3 size={13} />}</span><span className="gate-check-label">{label}</span><span className="gate-check-detail">{detail}</span><span className={cx("gate-check-state", `gate-check-state-${state}`)}>{state === "present" ? "Present" : state === "mismatch" ? "Mismatch" : "Review"}</span></div>;
}

const hypotheses = [
  { id: "01", title: "Influent organic load changed", label: "Process context", icon: ArrowUpRight, supports: "A comparable influent COD/BOD rise could support this explanation.", against: "No paired production or influent context is attached yet.", next: "Compare valid inlet samples for the same reporting period." },
  { id: "02", title: "Biological conditions shifted", label: "Operating conditions", icon: Waves, supports: "A change in dissolved oxygen or process indicators may be relevant.", against: "Current case records do not establish a change in operating conditions.", next: "Review DO and aeration/maintenance records for the period." },
  { id: "03", title: "Sampling or method differs", label: "Measurement quality", icon: FlaskConical, supports: "A different method, point or timing could create a non-comparable result.", against: "The example record lists a final-effluent point; method still needs review.", next: "Confirm sampling protocol and laboratory method with a reviewer." },
];

export function InvestigationScreen() {
  const [activeId, setActiveId] = React.useState("01");
  const [saved, setSaved] = React.useState(false);
  const active = hypotheses.find((item) => item.id === activeId) ?? hypotheses[0];
  return (
    <div className="screen">
      <ScreenHeading index="02 / 04" eyebrow="COUNTER-EVIDENCE WORKBENCH" title="A candidate is not a conclusion." description="Explore competing explanations side by side. See what could support each one, what is missing, and which check would help separate them." />
      <div className="screen-action-row"><span className="case-id-chip"><span className="case-id-dot" /> CASE AO–DEMO–01</span><span className="status-pill status-pill-amber"><span />Illustrative scenario</span></div>

      <div className="case-trigger panel"><div className="trigger-mark"><Activity size={19} /></div><div className="trigger-copy"><span className="panel-kicker">OBSERVATION UNDER REVIEW</span><strong>Effluent COD is outside the selected plant’s historical range.</strong><span>Example trigger only · no numeric finding claimed · comparison must pass the Evidence Gate first</span></div><Link href="/data-studio" className="subtle-action">Review evidence <ArrowRight size={14} /></Link></div>

      <div className="workbench-topline"><div><span className="panel-kicker">THREE PLAUSIBLE EXPLANATIONS</span><h2>Keep more than one possibility open.</h2></div><span className="no-confidence"><ShieldCheck size={14} /> No unsupported confidence scores</span></div>
      <div className="hypothesis-grid">
        {hypotheses.map((item) => { const Icon = item.icon; return <button key={item.id} className={cx("hypothesis-card", activeId === item.id && "hypothesis-card-active")} onClick={() => setActiveId(item.id)} aria-pressed={activeId === item.id}>
          <span className="hypothesis-card-top"><span className="hypothesis-icon"><Icon size={16} /></span><span>{item.label}</span><span className="hypothesis-number">{item.id}</span></span><strong>{item.title}</strong><span className="hypothesis-card-bottom">Explore evidence <ArrowRight size={13} /></span>
        </button>; })}
      </div>

      <section className="matrix-panel panel">
        <div className="matrix-heading"><div><span className="panel-kicker">COUNTER-EVIDENCE MATRIX / {active.id}</span><h2>{active.title}</h2></div><span className="review-state"><CircleDashed size={14} /> Unresolved</span></div>
        <div className="matrix-columns"><div className="matrix-cell matrix-support"><div className="matrix-cell-label"><span><CheckCircle2 size={14} /></span>Evidence that could support</div><p>{active.supports}</p></div><div className="matrix-cell matrix-contradict"><div className="matrix-cell-label"><span><X size={14} /></span>Evidence that could contradict</div><p>{active.against}</p></div><div className="matrix-cell matrix-next"><div className="matrix-cell-label"><span><Microscope size={14} /></span>Next discriminating check</div><p>{active.next}</p></div></div>
        <div className="matrix-foot"><span><Info size={13} /> Candidate explanations are not causal findings.</span><button className={cx("text-button", saved && "text-button-saved")} onClick={() => setSaved((state) => !state)}>{saved ? <><Check size={14} /> Added to case notes</> : <>Add to case notes <ArrowRight size={14} /></>}</button></div>
      </section>
      <div className="screen-bottom-rail"><span><strong>Review state:</strong> Open · engineer decision required</span><StepLink href="/resolution">Set a check & review retest</StepLink></div>
    </div>
  );
}

export function RetestScreen() {
  const [recorded, setRecorded] = React.useState(false);
  const [reviewed, setReviewed] = React.useState(false);
  const [open, setOpen] = React.useState(true);
  return (
    <div className="screen">
      <ScreenHeading index="03 / 04" eyebrow="INVESTIGATION & VERIFICATION" title="A task can close. A finding needs evidence." description="Keep the original observation, reviewer decision, corrective check and a suitable retest in one traceable case record." />
      <div className="screen-action-row"><span className="case-id-chip"><span className="case-id-dot" /> CASE AO–DEMO–01</span><span className={cx("status-pill", recorded ? "status-pill-blue" : "status-pill-amber")}><span />{recorded ? "Retest awaiting review" : "Retest required"}</span></div>

      <div className="case-timeline panel"><div className="timeline-label"><span className="panel-kicker">CASE LIFECYCLE</span><span>Human review at every decision</span></div><div className="timeline-track">{["Finding", "Investigate", "Action", "Retest", "Review"].map((label, index) => <div className={cx("timeline-step", index < (recorded ? 4 : 3) && "timeline-step-done", index === (recorded ? 4 : 3) && "timeline-step-current")} key={label}><span className="timeline-node">{index < (recorded ? 4 : 3) ? <Check size={12} /> : index + 1}</span><strong>{label}</strong><i /></div>)}</div></div>

      <div className="retest-layout">
        <section className="panel action-panel"><div className="panel-heading"><div><span className="panel-kicker">01 — ASSIGNED CHECK</span><h2>Review before acting.</h2></div><span className="action-state"><Clock3 size={13} /> Pending</span></div>
          <div className="action-owner"><div className="avatar-mark">ET</div><div><span className="detail-label">REVIEW OWNER</span><strong>ETP engineer <em>· demo role</em></strong></div><span className="due-date">No due date set</span></div>
          <div className="action-copy"><span className="detail-label">PROPOSED CHECK</span><p>Confirm that the next effluent sample uses a comparable point, period and lab method. Review influent, dissolved oxygen and maintenance records for context.</p></div>
          <button className="secondary-button" onClick={() => setOpen((value) => !value)}>{open ? "Mark example check reviewed" : "Reopen check"}<Check size={14} /></button>
          {!open && <div className="inline-confirm"><CheckCircle2 size={14} /> Check marked reviewed in this demo. No plant action was performed.</div>}
        </section>

        <section className="panel retest-panel"><div className="panel-heading"><div><span className="panel-kicker">02 — FOLLOW-UP EVIDENCE</span><h2>Retest, then review.</h2></div><span className="retest-lock"><LockKeyhole size={15} /></span></div>
          <div className="retest-gate"><div className="gate-wheel"><FileCheck2 size={18} /></div><div><strong>{recorded ? "Example record captured" : "Verification stays locked"}</strong><p>{recorded ? "A demo follow-up was added. A qualified reviewer must confirm sample point, method, period and comparability before deciding an outcome." : "No suitable follow-up evidence is attached. A completed task alone cannot verify improvement."}</p></div></div>
          <div className="retest-fields"><div><span className="detail-label">SAMPLE POINT</span><span>{recorded ? "Final effluent · reviewer pending" : "Required for retest"}</span></div><div><span className="detail-label">METHOD & TIME</span><span>{recorded ? "Example values · review required" : "Required for comparison"}</span></div></div>
          <button className="primary-button" onClick={() => setRecorded(true)} disabled={recorded}>{recorded ? "Example retest recorded" : "Record an example retest"}{recorded ? <Check size={15} /> : <ArrowRight size={15} />}</button>
          <button className={cx("review-toggle", reviewed && "review-toggle-done")} onClick={() => setReviewed((value) => !value)} disabled={!recorded}>{reviewed ? <><CheckCircle2 size={14} /> Reviewer decision still pending</> : <><BadgeCheck size={14} /> Preview human review state</>}</button>
        </section>
      </div>
      <div className="closure-rule"><span className="closure-icon"><LockKeyhole size={15} /></span><span><strong>Closure rule</strong> — only a qualified reviewer can record an outcome, and only with a comparable retest. A before/after change alone does not prove causality.</span><ChevronDown size={15} /></div>
      <div className="screen-bottom-rail"><span><strong>Case outcome:</strong> {recorded ? "In review · not verified" : "Open · retest required"}</span><StepLink href="/">Return to plant overview</StepLink></div>
    </div>
  );
}
