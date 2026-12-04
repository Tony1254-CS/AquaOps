"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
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
  X,
  BookOpen,
  Leaf,
} from "lucide-react";
import { MAIN_NAV_ITEMS } from "@/lib/navigation";
import { useAppStore } from "@/lib/store/app-store";
import { BrandMark } from "./brand-mark";

const icons = {
  LayoutDashboard,
  Database,
  GitFork,
  AlertTriangle,
  Disc,
  Search,
  CheckCircle2,
};
const groups = [
  { label: "Observe", ids: ["command-center", "data-studio", "process-map"] },
  {
    label: "Investigate",
    ids: ["incidents", "flight-recorder", "investigation"],
  },
  { label: "Verify", ids: ["resolution"] },
];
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
  const { incidents, capaActions } = useAppStore();
  const mobilePanel = useRef<HTMLElement>(null);
  const closeRef = useRef(onMobileClose);
  useEffect(() => {
    closeRef.current = onMobileClose;
  }, [onMobileClose]);
  useEffect(() => {
    if (!isMobileOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    mobilePanel.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeRef.current();
      if (event.key !== "Tab") return;
      const targets = mobilePanel.current?.querySelectorAll<HTMLElement>(
        "a[href],button:not([disabled])",
      );
      if (!targets?.length) return;
      const first = targets[0],
        last = targets[targets.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("keydown", handleKey);
      previous?.focus();
    };
  }, [isMobileOpen]);
  const activeCount = incidents.filter(
    (item) => item.status !== "resolved" && item.status !== "verified",
  ).length;
  const actionCount = capaActions.filter(
    (item) => item.status !== "Completed",
  ).length;
  const content = (collapsed: boolean, mobile = false) => (
    <>
      <div className="workspace-sidebar-brand">
        <BrandMark compact={collapsed} />
        {mobile && (
          <button
            className="workspace-sidebar-close"
            type="button"
            onClick={onMobileClose}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        )}
      </div>
      {!collapsed && (
        <div className="workspace-sidebar-caption">Evidence intelligence</div>
      )}
      <nav
        className="workspace-sidebar-navigation"
        aria-label={
          mobile ? "Mobile workspace navigation" : "Workspace navigation"
        }
      >
        {groups.map((group) => (
          <div key={group.label} className="workspace-nav-group">
            <span className="workspace-nav-label">
              {collapsed ? <span aria-hidden="true">···</span> : group.label}
            </span>
            {group.ids.map((id) => {
              const item = MAIN_NAV_ITEMS.find((nav) => nav.id === id)!;
              const Icon = icons[item.iconName];
              const active = pathname === item.href;
              const count =
                id === "incidents"
                  ? activeCount
                  : id === "resolution"
                    ? actionCount
                    : 0;
              return (
                <Link
                  key={id}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  aria-label={collapsed ? item.label : undefined}
                  aria-current={active ? "page" : undefined}
                  className={`workspace-nav-item ${active ? "is-active" : ""}`}
                  onClick={onMobileClose}
                >
                  <Icon size={18} strokeWidth={1.6} />
                  {!collapsed && (
                    <>
                      <span>{item.label}</span>
                      {count > 0 && <small>{count}</small>}
                    </>
                  )}
                  {active && (
                    <motion.span
                      layoutId={
                        mobile
                          ? "mobile-nav-indicator"
                          : "workspace-nav-indicator"
                      }
                      className="workspace-nav-indicator"
                      transition={{ duration: 0.2 }}
                    />
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="workspace-sidebar-bottom">
        {!collapsed && (
          <>
            <div className="workspace-sidebar-note">
              <Leaf size={19} strokeWidth={1.4} />
              <p>
                A clearer picture.
                <br />
                <span>A considered decision.</span>
              </p>
            </div>
            <Link href="/#evidence" className="workspace-sidebar-resource">
              <BookOpen size={16} />
              Data & methodology
            </Link>
          </>
        )}
        {!mobile && (
          <button
            type="button"
            className="workspace-collapse"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
          >
            {collapsed ? (
              <ChevronRight size={17} />
            ) : (
              <>
                <ChevronLeft size={17} />
                <span>Collapse navigation</span>
              </>
            )}
          </button>
        )}
      </div>
    </>
  );
  return (
    <>
      <aside
        className={`workspace-sidebar ${isCollapsed ? "is-collapsed" : ""}`}
      >
        {content(isCollapsed)}
      </aside>
      <AnimatePresence>
        {isMobileOpen && (
          <div className="workspace-mobile-navigation">
            <motion.button
              type="button"
              className="workspace-navigation-backdrop"
              aria-label="Close navigation"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onMobileClose}
            />
            <motion.aside
              ref={mobilePanel}
              className="workspace-mobile-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Workspace navigation"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.22, ease: "easeOut" }}
            >
              {content(false, true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
