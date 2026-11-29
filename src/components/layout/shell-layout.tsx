"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Beaker,
  Check,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  Droplets,
  FlaskConical,
  Layers3,
  Menu,
  Microscope,
  Search,
  Waves,
  X,
} from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { AppProvider } from "@/lib/store/app-store";

const steps = [
  { href: "/", label: "Plant overview", icon: Layers3 },
  { href: "/data-studio", label: "Evidence gate", icon: FlaskConical },
  { href: "/investigation", label: "Investigation", icon: Microscope },
  { href: "/resolution", label: "Retest & review", icon: ClipboardCheck },
];

function isCurrent(pathname: string, href: string) {
  return href === "/" ? pathname === "/" || pathname === "/command-center" : pathname.startsWith(href);
}

export function ShellLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [aboutOpen, setAboutOpen] = React.useState(false);
  const active = Math.max(0, steps.findIndex((step) => isCurrent(pathname, step.href)));

  return (
    <AppProvider>
    <div className="aqua-app min-h-screen">
      <header className="app-topbar">
        <Link href="/" className="brand-lockup" aria-label="AquaOps home">
          <span className="brand-mark"><Waves size={19} strokeWidth={1.7} /></span>
          <span className="brand-name">aqua<span>ops</span></span>
          <span className="brand-divider" />
          <span className="brand-context">ETP intelligence</span>
        </Link>

        <div className="topbar-right">
          <span className="prototype-chip"><span className="prototype-dot" /> Prototype workspace</span>
          <button className="icon-button help-button" onClick={() => setAboutOpen((open) => !open)} aria-label="About this prototype" aria-expanded={aboutOpen} title="About this prototype">
            <CircleHelp size={17} strokeWidth={1.7} />
          </button>
          <button className="icon-button mobile-menu-button" onClick={() => setMobileOpen((open) => !open)} aria-label={mobileOpen ? "Close navigation" : "Open navigation"}>
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
        {aboutOpen && <div className="about-popover"><strong>About this prototype</strong><p>The public research, illustrative scenario and sample actions are kept distinct. This interface is not connected to a live factory or regulator.</p><button onClick={() => setAboutOpen(false)} aria-label="Close about panel"><X size={13} /></button></div>}
      </header>

      <aside className={cn("app-sidebar", mobileOpen && "sidebar-open")}>
        <div className="sidebar-label">THE WORKFLOW</div>
        <nav aria-label="Product workflow" className="workflow-nav">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const current = isCurrent(pathname, step.href);
            const visited = index < active;
            return (
              <Link href={step.href} key={step.href} aria-current={current ? "page" : undefined} onClick={() => setMobileOpen(false)} className={cn("workflow-link", current && "workflow-link-active", visited && "workflow-link-visited")}>
                <span className="workflow-icon">{visited ? <Check size={15} /> : <Icon size={16} strokeWidth={1.7} />}</span>
                <span>{step.label}</span>
                {current && <ChevronRight className="workflow-chevron" size={15} />}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-bottom-icon"><Droplets size={16} /></div>
          <p>Evidence before explanation.</p>
          <span>A human-reviewed workspace for textile ETP investigations.</span>
          <a href="https://aethermind.bracucc.org/" target="_blank" rel="noreferrer">AetherMind Round 1 <ArrowUpRight size={13} /></a>
        </div>
      </aside>

      {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}

      <div className="app-main">
        <div className="demo-ribbon">
          <span className="demo-ribbon-mark"><Beaker size={13} /></span>
          <span><strong>Demonstration data</strong> · Sample records and case actions are illustrative; no live plant is connected.</span>
          <span className="demo-ribbon-right"><Search size={13} /> Source-labelled</span>
        </div>
        <main className="app-content">{children}</main>
        <footer className="app-footer">
          <span>AquaOps <i>·</i> Round 1 concept prototype</span>
          <span>Investigation support <i>·</i> not a compliance certificate</span>
        </footer>
      </div>
    </div>
    </AppProvider>
  );
}
