"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  Check, CheckCheck, ChevronDown, CircleHelp, FileCheck2,
  FileSpreadsheet, Fingerprint, FlaskConical, GitBranch, Menu,
  Minus, Plus, ScanLine, ShieldCheck, Waves, X,
} from "lucide-react";
import styles from "./landing-page.module.css";

gsap.registerPlugin(useGSAP);

const navigation = [
  { label: "Platform", href: "#platform" },
  { label: "How it works", href: "#workflow" },
  { label: "Our evidence", href: "#evidence" },
  { label: "Our purpose", href: "#purpose" },
];

const hypotheses = [
  {
    title: "Seasonal operating conditions",
    state: "Worth investigating",
    supporting: "Temperature and dissolved oxygen move together in the historical records.",
    contradicting: "Monthly averages cannot explain the timing of an individual event.",
    missing: "Daily measurements and the aeration maintenance record.",
  },
  {
    title: "A change in organic loading",
    state: "More context needed",
    supporting: "Influent COD and BOD records can help establish the loading context.",
    contradicting: "An oxygen change alone does not establish a change in organic load.",
    missing: "Comparable influent samples and production records for the same period.",
  },
  {
    title: "Measurement inconsistency",
    state: "Check the source",
    supporting: "A change in sample timing or method can affect comparability.",
    contradicting: "A consistent, documented method would weaken this explanation.",
    missing: "Sampling method, instrument calibration and source-log confirmation.",
  },
];

const workflow = [
  { icon: FileSpreadsheet, title: "Bring the records together.", label: "Collect", description: "Lab reports, spreadsheets and operator logs. One place to start, with the original source always in view." },
  { icon: ScanLine, title: "Know what you can trust.", label: "Validate", description: "Check the sample point, method, units and reporting period before putting two measurements side by side." },
  { icon: GitBranch, title: "Look at every explanation.", label: "Investigate", description: "Follow the evidence. See what supports an explanation, what challenges it, and what to check next." },
  { icon: CheckCheck, title: "Close the loop with evidence.", label: "Verify", description: "Assign an owner, record the action and review a suitable retest. Every decision leaves a trace." },
];

const faqs = [
  { question: "Who is AquaOps built for?", answer: "Textile wastewater treatment teams in Bangladesh: operators recording observations, engineers investigating changes, and compliance managers reviewing the supporting evidence." },
  { question: "What can I explore in the demo?", answer: "The frontend prototype includes historical plant records, evidence checks, competing investigation hypotheses, corrective actions and a retest workflow. The interactive examples illustrate the proposed experience; they are not a connected production system." },
  { question: "Where does the historical data come from?", answer: "A published Mendeley dataset covering three anonymised textile wastewater treatment plants in Bangladesh, from January 2022 to December 2025. It contains 144 monthly records and is licensed CC BY 4.0. Monthly records are historical context, not a live sensor feed." },
  { question: "Does AquaOps certify compliance or control equipment?", answer: "No. AquaOps is an investigation and evidence workspace. Qualified people review decisions. It does not issue regulatory certificates, establish a root cause automatically, or control chemical dosing, pumps or blowers." },
];

function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={`${styles.brand} ${light ? styles.brandLight : ""}`} aria-label="AquaOps home">
      <svg viewBox="0 0 38 38" fill="none" aria-hidden="true">
        <path d="M19 3C15 9 7 16 7 23a12 12 0 0 0 24 0c0-7-8-14-12-20Z" stroke="currentColor" strokeWidth="2.4" />
        <path d="M8 24c4-6 8 6 13 0s7-2 10-2M12 30c4-3 6 3 11-1" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
      </svg>
      <span>AquaOps<span className={styles.brandPeriod}>.</span></span>
    </Link>
  );
}

function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.65, ease: [0.2, 0.65, 0.3, 1] }}>
      {children}
    </motion.div>
  );
}

function MiniTrend() {
  return (
    <svg className={styles.miniTrend} viewBox="0 0 280 96" fill="none" role="img" aria-label="Illustrative trend showing temperature and dissolved oxygen varying over time">
      <path d="M0 24H280M0 48H280M0 72H280" stroke="#e7ede9" strokeDasharray="3 5" />
      <path d="M1 66 24 61 47 58 70 40 93 27 116 17 139 23 162 40 185 53 208 65 231 69 254 63 279 66" stroke="#b8b094" strokeWidth="2" strokeLinejoin="round" />
      <path d="M1 26 24 33 47 36 70 53 93 68 116 78 139 71 162 53 185 39 208 29 231 25 254 30 279 27" stroke="#327a6d" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}

function PlatformPreview() {
  const [tab, setTab] = useState("investigation");
  const [hypothesis, setHypothesis] = useState(0);
  const [methodConfirmed, setMethodConfirmed] = useState(false);
  const [retestRecorded, setRetestRecorded] = useState(false);
  const selected = hypotheses[hypothesis];

  return (
    <div className={styles.productPreview}>
      <div className={styles.previewToolbar}>
        <div className={styles.previewIdentity}><Waves size={21} /><strong>AquaOps</strong><span className={styles.toolbarDivider} /><span>Biological train</span></div>
        <span className={styles.sampleLabel}>Interactive concept</span>
      </div>
      <div className={styles.previewTabs} role="tablist" aria-label="Explore the AquaOps workflow">
        {[
          { id: "validation", label: "Evidence gate", icon: ScanLine },
          { id: "investigation", label: "Investigation", icon: GitBranch },
          { id: "verification", label: "Verification", icon: ShieldCheck },
        ].map(({ id, label, icon: Icon }) => (
          <button key={id} id={`preview-tab-${id}`} className={tab === id ? styles.previewTabActive : ""} type="button" role="tab" tabIndex={tab === id ? 0 : -1} aria-selected={tab === id} aria-controls={`preview-panel-${id}`} onClick={() => setTab(id)} onKeyDown={event => {
            const ids = ["validation", "investigation", "verification"];
            const position = ids.indexOf(tab);
            const next = event.key === "ArrowRight" ? (position + 1) % ids.length : event.key === "ArrowLeft" ? (position + ids.length - 1) % ids.length : event.key === "Home" ? 0 : event.key === "End" ? ids.length - 1 : -1;
            if (next < 0) return;
            event.preventDefault();
            setTab(ids[next]);
            document.getElementById(`preview-tab-${ids[next]}`)?.focus();
          }}>
            <Icon size={17} />{label}
            {tab === id && <motion.span className={styles.tabUnderline} layoutId="preview-underline" />}
          </button>
        ))}
      </div>
      <div className={styles.previewBody} id={`preview-panel-${tab}`} role="tabpanel" aria-labelledby={`preview-tab-${tab}`}>
        {tab === "investigation" && (
          <>
            <aside className={styles.observation}>
              <span className={styles.previewEyebrow}>The observation</span>
              <h3>Oxygen changed.<br />What else changed?</h3>
              <p>A seasonal pattern in the historical records opens a useful investigation question.</p>
              <MiniTrend />
              <div className={styles.chartLegend}><span><i />Dissolved oxygen</span><span><i />Temperature</span></div>
              <div className={styles.sourceNote}><FileSpreadsheet size={15} /><span>Published monthly records<br /><strong>2022–2025 · Biological train</strong></span></div>
            </aside>
            <div className={styles.hypothesisList}>
              <span className={styles.previewEyebrow}>Competing explanations</span>
              {hypotheses.map((item, index) => (
                <button type="button" key={item.title} aria-pressed={hypothesis === index} onClick={() => setHypothesis(index)} className={hypothesis === index ? styles.hypothesisSelected : ""}>
                  <span className={styles.selectionCircle}>{hypothesis === index && <span />}</span>
                  <span><strong>{item.title}</strong><small>{item.state}</small></span>
                </button>
              ))}
              <div className={styles.humanNote}><Fingerprint size={17} /><span>Evidence guides the investigation.<br />An engineer makes the decision.</span></div>
            </div>
            <div className={styles.evidenceColumn} aria-live="polite">
              <div className={styles.evidenceItem}><span className={styles.supporting}><Plus size={14} />Supporting evidence</span><p>{selected.supporting}</p></div>
              <div className={styles.evidenceItem}><span className={styles.contradicting}><Minus size={14} />Counter-evidence</span><p>{selected.contradicting}</p></div>
              <div className={styles.evidenceItem}><span className={styles.missing}><CircleHelp size={14} />Still missing</span><p>{selected.missing}</p></div>
            </div>
          </>
        )}
        {tab === "validation" && (
          <>
            <aside className={styles.observation}><span className={styles.previewEyebrow}>Before the comparison</span><h3>Good decisions start<br />with good context.</h3><p>Two values are only useful together when the sampling conditions line up.</p><div className={styles.documentVisual}><FileSpreadsheet size={38} strokeWidth={1.2} /><strong>Sample record</strong><span>Illustrative lab entry</span></div></aside>
            <div className={styles.validationChecks}><span className={styles.previewEyebrow}>Comparability checks</span>{["Parameter & unit", "Sampling point", "Reporting period", "Source record"].map(label => <div key={label}><span>{label}</span><span><Check size={15} />Matched</span></div>)}<div><span>Sample method</span><span className={!methodConfirmed ? styles.checkMissing : ""}>{methodConfirmed ? <Check size={15} /> : <CircleHelp size={15} />}{methodConfirmed ? "Confirmed" : "Needs review"}</span></div></div>
            <div className={styles.previewAction}><span className={styles.previewEyebrow}>Evidence state</span><ShieldCheck size={32} strokeWidth={1.2} /><h3>{methodConfirmed ? "Ready for comparison." : "Comparison on hold."}</h3><p aria-live="polite">{methodConfirmed ? "The illustrative record now has the context required for review." : "A missing method stays visible. The workspace asks for a check before drawing a conclusion."}</p><button type="button" onClick={() => setMethodConfirmed(!methodConfirmed)}>{methodConfirmed ? "Reset example" : "Confirm sample method"}</button></div>
          </>
        )}
        {tab === "verification" && (
          <>
            <aside className={styles.observation}><span className={styles.previewEyebrow}>Close the loop</span><h3>An action is complete.<br />Is the outcome verified?</h3><p>Keep the investigation, assigned action and follow-up evidence in the same record.</p><div className={styles.sourceNote}><Fingerprint size={19} /><span>Assigned to a plant engineer<br /><strong>Human review required</strong></span></div></aside>
            <div className={styles.retestTimeline}>{[{title:"Investigation reviewed", text:"Candidate checks documented", complete:true},{title:"Corrective action recorded",text:"Owner and action notes retained",complete:true},{title:"Comparable retest",text:retestRecorded ? "Illustrative follow-up attached" : "Waiting for follow-up evidence",complete:retestRecorded},{title:"Reviewer decision",text:"A qualified person reviews the outcome",complete:false}].map(step => <div key={step.title}><span className={step.complete ? styles.stepComplete : ""}>{step.complete ? <Check size={15} /> : <span />}</span><section><strong>{step.title}</strong><p>{step.text}</p></section></div>)}</div>
            <div className={styles.previewAction}><span className={styles.previewEyebrow}>Case status</span><FileCheck2 size={32} strokeWidth={1.2} /><h3>{retestRecorded ? "Ready for review." : "Retest required."}</h3><p aria-live="polite">{retestRecorded ? "The evidence is attached. Verification still belongs to the reviewer." : "Completing a task does not automatically verify the outcome."}</p><button type="button" onClick={() => setRetestRecorded(!retestRecorded)}>{retestRecorded ? "Reset example" : "Attach example retest"}</button></div>
          </>
        )}
      </div>
      <div className={styles.previewFooter}><span><span className={styles.outlineDot} />Illustrative investigation · Human review required</span><Link href="/investigation">Open the full workspace</Link></div>
    </div>
  );
}

export function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const page = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useGSAP(() => {
    if (reduceMotion) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo("[data-hero-image]", { yPercent: -3, scale: 1.08 }, { yPercent: 6, scale: 1.08, ease: "none", scrollTrigger: { trigger: "[data-hero]", start: "top top", end: "bottom top", scrub: 1 } });
      gsap.fromTo("[data-workflow-line]", { scaleX: 0 }, { scaleX: 1, transformOrigin: "left center", ease: "none", scrollTrigger: { trigger: "#workflow", start: "top 75%", end: "bottom 65%", scrub: 0.8 } });
    });
    return () => media.revert();
  }, { scope: page, dependencies: [reduceMotion], revertOnUpdate: true });

  const closeMenu = () => setMenuOpen(false);

  return (
    <MotionConfig reducedMotion="user">
      <div ref={page} className={styles.landing}>
        <a className={styles.skipLink} href="#main-content">Skip to content</a>
        <header className={styles.header}>
          <div className={styles.navbar}>
            <Brand />
            <nav className={styles.desktopNav} aria-label="Main navigation">{navigation.map(item => <a key={item.href} href={item.href}>{item.label}</a>)}</nav>
            <Link className={styles.navCta} href="/command-center">Explore demo<span className={styles.ctaDot} /></Link>
            <button className={styles.menuToggle} type="button" aria-expanded={menuOpen} aria-controls="mobile-navigation" aria-label={menuOpen ? "Close navigation" : "Open navigation"} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={23} /> : <Menu size={23} />}</button>
          </div>
          <AnimatePresence>{menuOpen && <motion.nav id="mobile-navigation" className={styles.mobileNav} aria-label="Mobile navigation" initial={{ opacity:0, height:0 }} animate={{ opacity:1, height:"auto" }} exit={{ opacity:0, height:0 }} onKeyDown={event => { if(event.key === "Escape") { closeMenu(); document.querySelector<HTMLButtonElement>(`.${styles.menuToggle}`)?.focus(); } }}>{navigation.map(item => <a key={item.href} href={item.href} onClick={closeMenu}>{item.label}</a>)}<Link href="/command-center" onClick={closeMenu}>Explore demo</Link></motion.nav>}</AnimatePresence>
        </header>

        <main id="main-content">
          <section className={styles.hero} data-hero>
            <div className={styles.heroCopy}>
              <motion.div className={styles.eyebrow} initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ duration:0.7 }}><span className={styles.eyebrowRule} />Evidence intelligence for better water</motion.div>
              <motion.h1 initial={{ opacity:0, y:22 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.8, delay:0.1, ease:[0.2,0.65,0.3,1] }}>Clear evidence.<br /><span>Better water.</span></motion.h1>
              <motion.p className={styles.heroDescription} initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.7, delay:0.24 }}>Turn scattered wastewater records into a clearer picture. Investigate what changed. Verify what worked.</motion.p>
              <motion.div className={styles.heroActions} initial={{ opacity:0, y:14 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.7, delay:0.34 }}><Link className={styles.primaryButton} href="/command-center">Explore the platform<span className={styles.ctaDot} /></Link><a className={styles.textLink} href="#platform">See it in action<ChevronDown size={16} /></a></motion.div>
              <div className={styles.heroFootnote}><div className={styles.smallCross}>+</div><p>Built for textile wastewater teams.<br /><span>Grounded in evidence. Guided by people.</span></p></div>
            </div>
            <motion.div className={styles.heroVisual} initial={{ opacity:0, clipPath:"inset(0 0 10% 0)" }} animate={{ opacity:1, clipPath:"inset(0 0 0% 0)" }} transition={{ duration:1.1, ease:[0.2,0.65,0.3,1] }}>
              <div className={styles.heroPhoto} data-hero-image><Image src="/landing/treatment-basins.webp" alt="Concept aerial visual of circular wastewater treatment basins with deep green water" fill priority sizes="(max-width: 760px) 100vw, 54vw" /></div>
              <div className={styles.imageTopline}><span>A different perspective on water.</span><ScanLine size={21} strokeWidth={1.3} /></div>
              <div className={styles.basinReticle} aria-hidden="true"><span /><i /><b /></div>
              <div className={styles.imageCaption}><span>WATER SYSTEMS, UNDERSTOOD.</span><small>Concept visual · AI-generated</small></div>
              <div className={styles.heroInsight}><span className={styles.insightIcon}><GitBranch size={22} strokeWidth={1.5} /></span><div><span>From observation to understanding</span><strong>Every decision has a source.</strong></div><span className={styles.insightMark}>+</span></div>
            </motion.div>
          </section>

          <section className={styles.evidenceStrip} aria-label="Historical dataset coverage">
            <p>Real operating records.<br /><strong>A grounded starting point.</strong></p>
            <div><strong>03</strong><span>Anonymised plants</span></div><div><strong>48<span>mo.</span></strong><span>Historical context</span></div><div><strong>144</strong><span>Monthly records</span></div>
            <a href="#evidence" className={styles.stripSource}><FileSpreadsheet size={19} /><span>Published research<br /><strong>Explore the evidence</strong></span></a>
          </section>

          <section id="platform" className={styles.platformSection}>
            <Reveal className={styles.sectionIntro}><div><span className={styles.eyebrow}><span className={styles.eyebrowRule} />A clearer way to investigate</span><h2>Go beyond<br />the alarm.</h2></div><p>An unusual reading is the beginning of a question.<br className={styles.desktopBreak} /> AquaOps connects the observation, the competing explanations and the evidence needed to move forward.</p></Reveal>
            <Reveal><PlatformPreview /></Reveal>
            <div className={styles.productCaption}><span>Less guesswork. More context.</span><p>Explore the tabs and explanations above. This is a frontend concept of the proposed workflow.</p></div>
          </section>

          <section id="workflow" className={styles.workflowSection}>
            <Reveal className={styles.sectionIntro}><div><span className={styles.eyebrow}><span className={styles.eyebrowRule} />Connected from the start</span><h2>From a scattered record<br />to a considered decision.</h2></div><p>One traceable journey.<br />Every step keeps the evidence close.</p></Reveal>
            <div className={styles.workflowGrid}><div className={styles.workflowLine} data-workflow-line />{workflow.map(({icon:Icon,title,label,description}) => <Reveal className={styles.workflowStep} key={label}><div className={styles.workflowIcon}><Icon size={24} strokeWidth={1.4} /></div><span className={styles.workflowLabel}>{label}</span><h3>{title}</h3><p>{description}</p></Reveal>)}</div>
          </section>

          <section id="evidence" className={styles.researchSection}>
            <Reveal className={styles.researchVisual}>
              <div className={styles.researchVisualTop}><Waves size={24} /><span>Historical context, made visible.</span></div>
              <div className={styles.researchChart}><span>DISSOLVED OXYGEN / TEMPERATURE</span><svg viewBox="0 0 520 210" fill="none" role="img" aria-label="Schematic showing seasonal variation; not a plot of source measurements"><path d="M0 40H520M0 90H520M0 140H520M0 190H520" stroke="#ffffff" strokeOpacity="0.12"/><path d="M0 172C30 172 40 155 65 129S100 42 130 44 170 100 195 143 230 180 260 170 300 88 325 51 365 66 390 111 435 180 455 166 495 100 520 70" stroke="#c6ded0" strokeWidth="2.5"/><path d="M0 55C30 57 40 74 65 98S100 175 130 173 170 118 195 75 230 38 260 48 300 130 325 168 365 151 390 107 435 40 455 52 495 118 520 146" stroke="#d7ceac" strokeWidth="2" strokeDasharray="5 5"/>
              </svg><div className={styles.researchAxis}><span>2022</span><span>2023</span><span>2024</span><span>2025</span></div></div>
              <div className={styles.researchVisualBottom}><span>Schematic illustration</span><span>Patterns are questions, not diagnoses.</span></div>
            </Reveal>
            <Reveal className={styles.researchCopy}><span className={styles.eyebrow}><span className={styles.eyebrowRule} />Evidence before assumptions</span><h2>Real records.<br />Honest boundaries.</h2><p>Our starting point is a published dataset from three textile wastewater treatment plants in Bangladesh. Four years of records give each observation a little more context.</p><div className={styles.researchDetails}><span><Check size={17} />CAS, biological and MBR-RO treatment trains</span><span><Check size={17} />January 2022 to December 2025</span><span><Check size={17} />Publicly attributed · CC BY 4.0</span></div><p className={styles.researchBoundary}>Monthly data shows historical patterns. It does not establish a live incident, a root cause or a verified intervention.</p><a className={styles.textLink} href="https://data.mendeley.com/datasets/t48gky2cn7/1" target="_blank" rel="noreferrer">Read the original dataset<FileSpreadsheet size={16} /></a></Reveal>
          </section>

          <section id="purpose" className={styles.purposeSection}>
            <Reveal><span className={styles.eyebrow}><span className={styles.eyebrowRule} />Built around the people doing the work</span><h2>Better decisions at the plant.<br /><span>A better outlook for our water.</span></h2></Reveal>
            <div className={styles.purposeGrid}><Reveal><FlaskConical size={28} strokeWidth={1.3} /><h3>For the plant team.</h3><p>Clear observations, useful checks and accountable actions. Designed around the everyday work of operators and engineers.</p></Reveal><Reveal><Fingerprint size={28} strokeWidth={1.3} /><h3>For the evidence trail.</h3><p>A source behind the observation. An owner behind the action. A reviewer behind the decision.</p></Reveal><Reveal><Waves size={28} strokeWidth={1.3} /><h3>For responsible water use.</h3><p>Aligned with UN SDG Target 6.3, with a focus on evidence quality, investigation coverage and retest completion.</p><a href="https://sdgs.un.org/goals/goal6" target="_blank" rel="noreferrer">Explore SDG 6.3</a></Reveal></div>
          </section>

          <section className={styles.faqSection}>
            <Reveal className={styles.faqIntro}><span className={styles.eyebrow}><span className={styles.eyebrowRule} />A little more context</span><h2>Good questions.<br />Clear answers.</h2><p>A closer look at the product,<br />the data and the boundaries.</p></Reveal>
            <div className={styles.faqList}>{faqs.map((faq,index) => <div key={faq.question} className={styles.faqItem}><h3><button type="button" id={`faq-question-${index}`} aria-expanded={openFaq === index} aria-controls={`faq-answer-${index}`} onClick={() => setOpenFaq(openFaq === index ? null : index)}>{faq.question}{openFaq === index ? <Minus size={20} /> : <Plus size={20} />}</button></h3><div id={`faq-answer-${index}`} role="region" aria-labelledby={`faq-question-${index}`} hidden={openFaq !== index}><p>{faq.answer}</p></div></div>)}</div>
          </section>

          <section className={styles.closingSection}>
            <div className={styles.closingRings} aria-hidden="true"><i /><i /><i /><i /></div>
            <Reveal><span className={styles.eyebrow}>A clearer picture starts here.</span><h2>Make the next decision<br /><span>an informed one.</span></h2><Link className={styles.lightButton} href="/command-center">Explore AquaOps<span className={styles.ctaDot} /></Link><p>Explore the frontend prototype. No account needed.</p></Reveal>
          </section>
        </main>

        <footer className={styles.footer}><div className={styles.footerTop}><div><Brand /><p>Clear evidence. Better water.</p></div><nav aria-label="Footer navigation"><a href="#platform">Platform</a><a href="#evidence">Data & methodology</a><a href="https://github.com/Tony1254-CS/AquaOps" target="_blank" rel="noreferrer">GitHub</a><a href="https://aethermind.bracucc.org/" target="_blank" rel="noreferrer">Aethermind 2026</a></nav></div><div className={styles.footerBottom}><span>© 2026 AquaOps</span><span>Designed for Bangladesh. Built with a global perspective.</span><span>Round 1 · Frontend prototype</span></div></footer>
      </div>
    </MotionConfig>
  );
}
