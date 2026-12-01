"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  Menu,
  Bell,
  Building2,
  Clock,
  Radio,
  ChevronDown,
  Search,
  Sparkles,
} from "lucide-react";
import { NotificationPanel } from "./notification-panel";
import { UserProfileModal } from "./user-profile-modal";
import { GroundedCopilotDrawer } from "@/components/copilot/grounded-copilot-drawer";
import { useAppStore } from "@/lib/store/app-store";

interface TopNavProps {
  onMobileMenuOpen: () => void;
}

const emptySubscribe = () => () => {};

export function TopNav({ onMobileMenuOpen }: TopNavProps) {
  const { notifications, setIsGlobalSearchOpen, plant } = useAppStore();
  const [timeStr, setTimeStr] = React.useState<string>("");
  const [dateStr, setDateStr] = React.useState<string>("");
  const [isNotifOpen, setIsNotifOpen] = React.useState<boolean>(false);
  const [isProfileOpen, setIsProfileOpen] = React.useState<boolean>(false);
  const [isCopilotOpen, setIsCopilotOpen] = React.useState<boolean>(false);

  // Hydration safety flag
  const isMounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const unreadCount = isMounted ? notifications.filter((n) => !n.read).length : 0;

  React.useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      // Bangladesh Standard Time is UTC+6
      const bstOptions: Intl.DateTimeFormatOptions = {
        timeZone: "Asia/Dhaka",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      };
      const dateOptions: Intl.DateTimeFormatOptions = {
        timeZone: "Asia/Dhaka",
        day: "2-digit",
        month: "short",
        year: "numeric",
      };
      setTimeStr(new Intl.DateTimeFormat("en-GB", bstOptions).format(now));
      setDateStr(new Intl.DateTimeFormat("en-GB", dateOptions).format(now));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-[#E1EAE6] bg-[#FFFFFF] px-2.5 sm:px-6 shadow-xs select-none gap-1.5 sm:gap-3">
        {/* Left Side: Mobile Menu Button & Clean Facility Badge */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 flex-1 sm:flex-initial">
          <button
            onClick={onMobileMenuOpen}
            className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] text-[#71847E] hover:text-[#263B38] hover:bg-[#EAF2EF] lg:hidden"
            title="Open Navigation Menu"
          >
            <Menu className="h-4 w-4" />
          </button>

          {/* Facility Status Badge */}
          <div className="flex h-8 sm:h-9 min-w-0 max-w-full items-center gap-1.5 sm:gap-2 rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] px-2 sm:px-3 text-xs">
            <Building2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#174F49] shrink-0" />
            <span className="font-semibold text-[#174F49] truncate text-[11px] sm:text-xs">
              {plant.name}
            </span>
            <span className="text-[#E1EAE6] hidden md:inline">•</span>
            <span className="text-[11px] text-[#71847E] hidden md:inline whitespace-nowrap">
              Unit #02
            </span>
            <span
              className={cn(
                "hidden lg:inline-flex items-center gap-1.5 ml-1 text-[10px] font-mono font-medium px-2 py-0.5 rounded-full border whitespace-nowrap shrink-0",
                plant.statusLevel === "critical"
                  ? "bg-[#FDF2F2] text-[#D45F5F] border-[#FAD2D2]"
                  : plant.statusLevel === "warning"
                  ? "bg-[#FEF9EE] text-[#D69A36] border-[#FBEAC9]"
                  : "bg-[#EDF7F2] text-[#27845F] border-[#C5E6D6]"
              )}
            >
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full shrink-0",
                  plant.statusLevel === "critical"
                    ? "bg-[#D45F5F]"
                    : plant.statusLevel === "warning"
                    ? "bg-[#D69A36]"
                    : "bg-[#27845F]"
                )}
              />
              {plant.status}
            </span>
          </div>
        </div>

        {/* Center / Search Area: Fixed Width, Pill-Shaped, Never Wraps */}
        <div className="flex-1 max-w-md mx-2 hidden sm:block min-w-0">
          <button
            onClick={() => setIsGlobalSearchOpen(true)}
            className="flex h-9 w-full items-center justify-between rounded-full border border-[#E1EAE6] bg-[#F6F9F8] px-3.5 text-xs text-[#71847E] hover:border-[#38AFA0] hover:bg-[#FFFFFF] shadow-2xs transition-all whitespace-nowrap cursor-pointer"
            title="Global Search (Ctrl+K / Cmd+K)"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Search className="h-3.5 w-3.5 text-[#38AFA0] shrink-0" />
              <span className="truncate text-left text-xs text-[#71847E]">
                Search parameters, equipment, incidents...
              </span>
            </div>
            <kbd className="hidden md:inline-flex items-center text-[10px] font-mono bg-[#FFFFFF] px-1.5 py-0.5 rounded border border-[#E1EAE6] text-[#71847E] shrink-0 ml-2">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Right Side: Operational Telemetry Status, Notifications & Operator Profile */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Mobile search icon button when search input is hidden on mobile */}
          <button
            onClick={() => setIsGlobalSearchOpen(true)}
            className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] text-[#71847E] hover:border-[#38AFA0] sm:hidden"
            title="Search"
          >
            <Search className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#38AFA0]" />
          </button>

          {/* Operational BST Clock (Only shown on wider screens to prevent crowding) */}
          <div className="hidden 2xl:flex h-9 shrink-0 items-center gap-2 rounded-xl border border-[#E1EAE6] bg-[#F6F9F8] px-3 text-xs whitespace-nowrap">
            <Clock className="h-3.5 w-3.5 text-[#38AFA0] shrink-0" />
            <div className="flex items-center gap-1.5 font-mono text-[11px] whitespace-nowrap">
              <span className="text-[#71847E]">{dateStr}</span>
              <span className="text-[#E1EAE6]">•</span>
              <span className="text-[#174F49] font-bold">{timeStr || "12:00:00"}</span>
              <span className="text-[10px] text-[#71847E]">BST</span>
            </div>
          </div>

          {/* DoE Regulatory Compliance Badge (Shown on large screens) */}
          <div className="hidden xl:flex h-9 shrink-0 items-center gap-2 rounded-xl border border-[#C5E6D6] bg-[#EDF7F2] px-3 text-xs whitespace-nowrap">
            <Radio className="h-3.5 w-3.5 text-[#27845F] shrink-0" />
            <span className="text-[#71847E] text-[11px]">DoE Station 01:</span>
            <span className="text-[#27845F] font-bold font-mono text-xs">
              {plant.dischargeComplianceRate}% Compliant
            </span>
          </div>

          {/* Notification Button */}
          <div className="relative shrink-0">
            <button
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              className={cn(
                "relative flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border transition-colors",
                isNotifOpen
                  ? "border-[#38AFA0] bg-[#EAF2EF] text-[#174F49]"
                  : "border-[#E1EAE6] bg-[#FFFFFF] text-[#71847E] hover:border-[#38AFA0] hover:text-[#263B38]"
              )}
              title="System Notifications"
            >
              <Bell className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D45F5F] px-1 text-[9px] font-bold text-white shadow-xs">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notification Dropdown Panel */}
            <NotificationPanel
              isOpen={isNotifOpen}
              onClose={() => setIsNotifOpen(false)}
            />
          </div>

          {/* Grounded Technical Copilot Button */}
          <button
            onClick={() => setIsCopilotOpen(true)}
            className="flex h-8 w-8 sm:h-9 sm:w-auto items-center justify-center gap-1.5 rounded-xl border border-[#38AFA0] bg-[#EBF7F5] px-0 sm:px-3 text-xs font-semibold text-[#174F49] hover:bg-[#B9DED3]/40 shadow-2xs transition-colors shrink-0"
            title="Grounded Technical Copilot (ECR 2023 & SOP Citing)"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#38AFA0] shrink-0" />
            <span className="hidden md:inline">Grounded Copilot</span>
          </button>

          {/* User Profile Area — Guaranteed Never to Wrap */}
          <button
            onClick={() => setIsProfileOpen(true)}
            className="flex h-8 sm:h-9 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] px-1 sm:px-2.5 hover:border-[#38AFA0] transition-colors text-left whitespace-nowrap cursor-pointer shadow-2xs"
            title="Operator Profile & Baseline Tools"
          >
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#174F49] text-white text-[11px] font-bold font-mono">
              TI
            </div>
            <div className="hidden lg:flex flex-col justify-center leading-none whitespace-nowrap">
              <span className="text-xs font-semibold text-[#263B38] whitespace-nowrap">
                Engr. T. Islam
              </span>
              <span className="text-[10px] text-[#71847E] mt-0.5 whitespace-nowrap font-sans">
                Shift A • Lead Chemist
              </span>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-[#71847E] hidden lg:block shrink-0 ml-0.5" />
          </button>
        </div>
      </header>

      {/* User Profile Modal */}
      <UserProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
      />

      {/* Grounded Technical Copilot Assistant Drawer */}
      <GroundedCopilotDrawer
        isOpen={isCopilotOpen}
        onClose={() => setIsCopilotOpen(false)}
      />
    </>
  );
}
