"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Menu,
  Bell,
  Search,
  BookOpen,
  Sparkles,
  ChevronDown,
  Layers,
} from "lucide-react";
import { NotificationPanel } from "./notification-panel";
import { UserProfileModal } from "./user-profile-modal";
import { GroundedCopilotDrawer } from "@/components/copilot/grounded-copilot-drawer";
import { useAppStore } from "@/lib/store/app-store";
import type { PlantKey } from "@/types";

const emptySubscribe = () => () => {};
export function TopNav({ onMobileMenuOpen }: { onMobileMenuOpen: () => void }) {
  const {
    notifications,
    setIsGlobalSearchOpen,
    selectedPlantId,
    setSelectedPlantId,
  } = useAppStore();
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const unread = mounted
    ? notifications.filter((item) => !item.read).length
    : 0;
  return (
    <>
      <header className="workspace-topbar">
        <button
          className="workspace-icon-button workspace-mobile-menu"
          type="button"
          onClick={onMobileMenuOpen}
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>
        <div className="workspace-plant-picker">
          <Layers size={17} />
          <label className="sr-only" htmlFor="workspace-plant">
            Select treatment train
          </label>
          <select
            id="workspace-plant"
            value={selectedPlantId}
            onChange={(event) =>
              setSelectedPlantId(event.target.value as PlantKey)
            }
          >
            <option value="Biological">Biological train</option>
            <option value="CAS">CAS train</option>
            <option value="MBR-RO">MBR-RO train</option>
          </select>
          <ChevronDown size={14} aria-hidden="true" />
        </div>
        <span className="workspace-topbar-divider" />
        <button
          className="workspace-search"
          type="button"
          onClick={() => setIsGlobalSearchOpen(true)}
          aria-label="Search workspace"
        >
          <Search size={17} />
          <span>Search the workspace</span>
          <kbd>Ctrl K</kbd>
        </button>
        <div className="workspace-topbar-actions">
          <span className="workspace-demo-label">Frontend demo</span>
          <Link
            href="/#platform"
            className="workspace-icon-button workspace-help"
            aria-label="About AquaOps"
          >
            <BookOpen size={18} />
          </Link>
          <div className="workspace-notification-anchor">
            <button
              type="button"
              className="workspace-icon-button"
              aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
              aria-expanded={notificationOpen}
              onClick={() => setNotificationOpen(!notificationOpen)}
            >
              <Bell size={18} />
              {unread > 0 && <span className="workspace-notification-dot" />}
            </button>
            <NotificationPanel
              isOpen={notificationOpen}
              onClose={() => setNotificationOpen(false)}
            />
          </div>
          <button
            type="button"
            className="workspace-copilot-button"
            onClick={() => setCopilotOpen(true)}
          >
            <Sparkles size={16} />
            <span>Evidence assistant</span>
          </button>
          <button
            className="workspace-avatar"
            type="button"
            onClick={() => setProfileOpen(true)}
            aria-label="Open operator profile"
          >
            TI
          </button>
        </div>
      </header>
      <UserProfileModal
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
      />
      <GroundedCopilotDrawer
        isOpen={copilotOpen}
        onClose={() => setCopilotOpen(false)}
      />
    </>
  );
}
