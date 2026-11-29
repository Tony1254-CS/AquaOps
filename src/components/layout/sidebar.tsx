"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { MAIN_NAV_ITEMS, NavItem } from "@/lib/navigation";
import {
  LayoutDashboard,
  Database,
  GitFork,
  AlertTriangle,
  Disc,
  Search,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Activity,
  Radio,
  X,
} from "lucide-react";

const ICON_MAP = {
  LayoutDashboard,
  Database,
  GitFork,
  AlertTriangle,
  Disc,
  Search,
  CheckCircle2,
};

interface SidebarProps {
  isMobileOpen: boolean;
  onMobileClose: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({
  isMobileOpen,
  onMobileClose,
  isCollapsed,
  onToggleCollapse,
}: SidebarProps) {
  const pathname = usePathname();

  const renderNavLinks = () => (
    <div className="flex-1 space-y-1 px-3 py-4">
      <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-[#8A9B95]">
        {!isCollapsed && "OPERATIONS"}
      </div>

      {MAIN_NAV_ITEMS.map((item: NavItem) => {
        const IconComponent = ICON_MAP[item.iconName];
        const isActive =
          pathname === item.href ||
          (item.href === "/command-center" && pathname === "/") ||
          (item.href !== "/" && pathname.startsWith(item.href));

        return (
          <Link
            key={item.id}
            href={item.href}
            onClick={onMobileClose}
            className={cn(
              "group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-medium transition-all duration-150 select-none",
              isActive
                ? "bg-[#174F49] text-white font-semibold shadow-sm"
                : "text-[#5C6E68] hover:bg-[#F2F6F4] hover:text-[#174F49]",
              isCollapsed && "justify-center px-2"
            )}
            title={isCollapsed ? item.label : undefined}
          >
            <IconComponent
              className={cn(
                "h-4 w-4 shrink-0 transition-colors",
                isActive ? "text-white" : "text-[#71847E] group-hover:text-[#174F49]"
              )}
            />

            {!isCollapsed && (
              <div className="flex flex-1 items-center justify-between overflow-hidden">
                <span className="truncate">{item.label}</span>
                {item.badge && (
                  <span
                    className={cn(
                      "ml-2 rounded-full px-2 py-0.5 text-[10px] font-mono font-bold shrink-0",
                      isActive
                        ? "bg-white/20 text-white border border-white/30"
                        : item.badgeType === "critical"
                        ? "bg-[#FDF2F2] text-[#D45F5F] border border-[#FAD2D2]"
                        : item.badgeType === "warning"
                        ? "bg-[#FEF9EE] text-[#D69A36] border border-[#FBEAC9]"
                        : item.badgeType === "info"
                        ? "bg-[#EAF2EF] text-[#174F49] border border-[#B9DED3]"
                        : "bg-[#EDF7F2] text-[#27845F] border border-[#C5E6D6]"
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
            )}
          </Link>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#174F49]/20 backdrop-blur-xs lg:hidden"
          onClick={onMobileClose}
        />
      )}

      {/* Mobile Slide-Over Drawer */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#FFFFFF] border-r border-[#E1EAE6] shadow-xl transition-transform duration-300 ease-in-out lg:hidden",
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#E1EAE6] px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EAF2EF] text-[#174F49]">
              <Droplets className="h-5 w-5 text-[#174F49]" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-[#174F49] flex items-center gap-2">
                <span>AquaOps</span>
                <span className="text-[10px] font-medium bg-[#EAF2EF] text-[#174F49] px-1.5 py-0.2 rounded border border-[#B9DED3]">
                  ETP
                </span>
              </div>
              <div className="text-[11px] text-[#71847E]">Environmental Intelligence</div>
            </div>
          </div>
          <button
            onClick={onMobileClose}
            className="rounded-lg p-1.5 text-[#71847E] hover:bg-[#F6F9F8] hover:text-[#263B38]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {renderNavLinks()}

        {/* Mobile Footer */}
        <div className="border-t border-[#E1EAE6] p-4 bg-[#F6F9F8]">
          <div className="flex items-center gap-2 text-xs text-[#263B38] font-medium">
            <Radio className="h-3.5 w-3.5 text-[#27845F]" />
            <span>DoE Telemetry: Connected</span>
          </div>
          <div className="text-[11px] text-[#71847E] mt-1 font-mono">
            Gazipur Station 01 • 18/18 Probes
          </div>
        </div>
      </aside>

      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col border-r border-[#E1EAE6] bg-[#FFFFFF] transition-all duration-300 ease-in-out relative z-30 shrink-0 select-none shadow-xs",
          isCollapsed ? "w-16" : "w-64"
        )}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-[#E1EAE6] px-4">
          <div className={cn("flex items-center gap-3 overflow-hidden", isCollapsed && "justify-center w-full")}>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF2EF] text-[#174F49] shadow-xs">
              <Droplets className="h-5 w-5 text-[#174F49]" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-sm font-bold tracking-tight text-[#174F49]">
                  <span>AquaOps</span>
                  <span className="text-[10px] font-medium bg-[#EAF2EF] text-[#174F49] px-1.5 py-0.2 rounded border border-[#B9DED3]">
                    ETP
                  </span>
                </div>
                <div className="text-[11px] text-[#71847E] truncate">Environmental Intelligence</div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation list */}
        {renderNavLinks()}

        {/* Bottom Hardware / Telemetry Status Card */}
        <div className="border-t border-[#E1EAE6] p-3.5 bg-[#F6F9F8]">
          {!isCollapsed ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 font-medium text-[#263B38]">
                  <Activity className="h-3.5 w-3.5 text-[#38AFA0]" />
                  <span>Telemetry Gateway</span>
                </div>
                <span className="flex items-center gap-1 text-[11px] text-[#27845F] font-semibold">
                  <span className="h-2 w-2 rounded-full bg-[#27845F]" />
                  Active
                </span>
              </div>
              <div className="text-[11px] text-[#71847E] font-mono flex items-center justify-between">
                <span>Modbus 18/18</span>
                <span>Latency: 45ms</span>
              </div>
              <div className="w-full bg-[#E1EAE6] h-1.5 rounded-full overflow-hidden">
                <div className="bg-[#27845F] h-full w-[98%] rounded-full" />
              </div>
            </div>
          ) : (
            <div className="flex justify-center" title="Telemetry Gateway: Active (18/18 Online)">
              <div className="h-2.5 w-2.5 rounded-full bg-[#27845F]" />
            </div>
          )}
        </div>

        {/* Collapse toggle button */}
        <button
          onClick={onToggleCollapse}
          className="absolute -right-3 top-20 flex h-6 w-6 items-center justify-center rounded-full border border-[#E1EAE6] bg-[#FFFFFF] text-[#71847E] shadow-sm hover:bg-[#EAF2EF] hover:text-[#174F49] hover:border-[#38AFA0] transition-colors z-40"
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? (
            <ChevronRight className="h-3.5 w-3.5" />
          ) : (
            <ChevronLeft className="h-3.5 w-3.5" />
          )}
        </button>
      </aside>
    </>
  );
}
