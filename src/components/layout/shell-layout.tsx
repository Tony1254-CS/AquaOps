"use client";

import * as React from "react";
import { Sidebar } from "./sidebar";
import { TopNav } from "./top-nav";
import { Breadcrumbs } from "./breadcrumbs";
import { AppProvider } from "@/lib/store/app-store";
import { GlobalSearchModal } from "./global-search-modal";
import { ToastContainer } from "@/components/ui/toast-container";

interface ShellLayoutProps {
  children: React.ReactNode;
}

export function ShellLayout({ children }: ShellLayoutProps) {
  const [isMobileOpen, setIsMobileOpen] = React.useState<boolean>(false);
  const [isCollapsed, setIsCollapsed] = React.useState<boolean>(false);

  return (
    <AppProvider>
      <div
        className="flex h-screen w-full overflow-hidden bg-[#F6F9F8] text-[#263B38]"
        suppressHydrationWarning
      >
        {/* Sidebar */}
        <Sidebar
          isMobileOpen={isMobileOpen}
          onMobileClose={() => setIsMobileOpen(false)}
          isCollapsed={isCollapsed}
          onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
        />

        {/* Main Content Area */}
        <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
          {/* Top Navigation */}
          <TopNav onMobileMenuOpen={() => setIsMobileOpen(true)} />

          {/* Sub-header with Breadcrumbs & Telemetry Status */}
          <div className="flex h-10 shrink-0 items-center justify-between border-b border-[#E1EAE6] bg-[#FFFFFF] px-3 sm:px-6 select-none whitespace-nowrap gap-2 sm:gap-4 overflow-x-auto">
            <Breadcrumbs />
            <div className="hidden md:flex items-center gap-3 text-[11px] font-mono text-[#71847E] whitespace-nowrap shrink-0">
              <span className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-2 w-2 rounded-full bg-[#27845F] shrink-0" />
                DoE Station ID: GAZ-ETP-002
              </span>
              <span>•</span>
              <span className="whitespace-nowrap">Sampling: Continuous Online</span>
            </div>
          </div>

          {/* Scrollable Workspace */}
          <main className="flex-1 overflow-y-auto overflow-x-hidden bg-[#F6F9F8] bg-environmental-pattern p-3 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-7xl w-full min-w-0 space-y-6">
              {children}
            </div>
          </main>
        </div>

        {/* Global Floating Modals & Feedback Container */}
        <GlobalSearchModal />
        <ToastContainer />
      </div>
    </AppProvider>
  );
}
