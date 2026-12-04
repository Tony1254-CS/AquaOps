"use client";

import { Suspense, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { MotionConfig, motion } from "motion/react";
import { Leaf, ExternalLink } from "lucide-react";
import { Sidebar } from "./sidebar";
import { TopNav } from "./top-nav";
import { AppProvider } from "@/lib/store/app-store";
import { GlobalSearchModal } from "./global-search-modal";
import { ToastContainer } from "@/components/ui/toast-container";
import "./workspace.css";
import "./workspace-details.css";

const pageSections: Record<string, string> = {
  "/command-center": "Observe / Overview",
  "/data-studio": "Observe / Data studio",
  "/process-map": "Observe / Process map",
  "/incidents": "Investigate / Incidents",
  "/flight-recorder": "Investigate / Historical explorer",
  "/investigation": "Investigate / Evidence workbench",
  "/resolution": "Verify / Actions & retests",
};
function WorkspaceFrame({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const steps = [
    { href: "/command-center", label: "Overview", section: "Observe" },
    {
      href: "/data-studio?tab=evidence_gate",
      label: "Evidence gate",
      section: "Validate",
    },
    { href: "/investigation", label: "Investigation", section: "Investigate" },
    { href: "/resolution", label: "Actions & retests", section: "Verify" },
  ];
  return (
    <div className="aqua-workspace">
      <a href="#workspace-content" className="workspace-skip-link">
        Skip to workspace
      </a>
      <Sidebar
        isMobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        isCollapsed={collapsed}
        onToggleCollapse={() => setCollapsed(!collapsed)}
      />
      <div className="workspace-main-column">
        <TopNav onMobileMenuOpen={() => setMobileOpen(true)} />
        <main
          id="workspace-content"
          className="workspace-scroll-area"
          tabIndex={-1}
        >
          <div className="workspace-content">
            <div className="workspace-context">
              <span>{pageSections[pathname] || "Workspace"}</span>
              <Link href="/">
                View website
                <ExternalLink size={13} />
              </Link>
            </div>
            <nav
              className="workspace-journey"
              aria-label="Core evidence workflow"
            >
              {steps.map((step) => (
                <Link
                  key={step.href}
                  href={step.href}
                  aria-current={
                    pathname === step.href.split("?")[0] ? "step" : undefined
                  }
                >
                  <span>{step.section}</span>
                  <strong>{step.label}</strong>
                </Link>
              ))}
            </nav>
            {pathname !== "/command-center" && <p className="workspace-mode-note">Frontend demonstration · Historical records and illustrative scenarios are labelled separately. Human review remains part of the workflow.</p>}
            <motion.div
              key={pathname}
              className="workspace-page"
              initial={{ opacity: 0, y: 9 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              {children}
            </motion.div>
            <footer className="workspace-footer">
              <span>
                <Leaf size={14} />
                Clear evidence. Better water.
              </span>
              <span>Published history & illustrative workflow scenarios</span>
              <Link href="/#evidence">Sources & methodology</Link>
            </footer>
          </div>
        </main>
      </div>
      <GlobalSearchModal />
      <ToastContainer />
    </div>
  );
}
export function ShellLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <MotionConfig reducedMotion="user">
        <Suspense>
          <WorkspaceFrame>{children}</WorkspaceFrame>
        </Suspense>
      </MotionConfig>
    </AppProvider>
  );
}
