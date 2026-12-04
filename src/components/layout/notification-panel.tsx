"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Bell, AlertTriangle, Info, CheckCheck, ExternalLink, X } from "lucide-react";
import { useAppStore } from "@/lib/store/app-store";

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NotificationPanel({ isOpen, onClose }: NotificationPanelProps) {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAppStore();
  const [filter, setFilter] = React.useState<"all" | "critical" | "warning">("all");

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filteredNotifications = notifications.filter((n) => {
    if (filter === "all") return true;
    return n.severity === filter;
  });

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40" onClick={onClose} />

      {/* Popover Card */}
      <div className="fixed inset-x-3 top-16 sm:inset-x-auto sm:absolute sm:right-0 sm:top-12 z-50 sm:w-96 rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] shadow-xl animate-in fade-in-0 zoom-in-95 duration-150 select-none">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--workspace-border)] px-4 py-3">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-[var(--workspace-ink)]" />
            <h3 className="text-sm font-semibold text-[var(--workspace-text)]">
              Environmental Alerts
            </h3>
            {unreadCount > 0 && (
              <span className="rounded-full bg-[#FDF2F2] px-2 py-0.5 text-[12px] font-mono font-bold text-[#D45F5F] border border-[#FAD2D2]">
                {unreadCount} New
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={markAllNotificationsRead}
              title="Mark all as read"
              className="text-[var(--workspace-muted)] hover:text-[var(--workspace-ink)] p-1.5 rounded-lg hover:bg-[var(--workspace-canvas)] transition-colors"
            >
              <CheckCheck className="h-4 w-4" />
            </button>
            <button
              onClick={onClose}
              className="text-[var(--workspace-muted)] hover:text-[var(--workspace-text)] p-1.5 rounded-lg hover:bg-[var(--workspace-canvas)] transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 border-b border-[var(--workspace-border)] px-4 py-2 bg-[var(--workspace-canvas)] text-[12px]">
          <button
            onClick={() => setFilter("all")}
            className={cn(
              "px-2.5 py-1 rounded-md transition-colors font-medium",
              filter === "all"
                ? "bg-[var(--workspace-surface)] text-[var(--workspace-ink)] shadow-xs font-semibold border border-[var(--workspace-border)]"
                : "text-[var(--workspace-muted)] hover:text-[var(--workspace-text)]"
            )}
          >
            All ({notifications.length})
          </button>
          <button
            onClick={() => setFilter("critical")}
            className={cn(
              "px-2.5 py-1 rounded-md transition-colors font-medium",
              filter === "critical"
                ? "bg-[#FDF2F2] text-[#D45F5F] font-semibold border border-[#FAD2D2]"
                : "text-[var(--workspace-muted)] hover:text-[#D45F5F]"
            )}
          >
            Critical
          </button>
          <button
            onClick={() => setFilter("warning")}
            className={cn(
              "px-2.5 py-1 rounded-md transition-colors font-medium",
              filter === "warning"
                ? "bg-[#FEF9EE] text-[#D69A36] font-semibold border border-[#FBEAC9]"
                : "text-[var(--workspace-muted)] hover:text-[#D69A36]"
            )}
          >
            Warning
          </button>
        </div>

        {/* Notification List */}
        <div className="max-h-80 overflow-y-auto divide-y divide-[var(--workspace-border)]">
          {filteredNotifications.length === 0 ? (
            <div className="p-6 text-center text-sm text-[var(--workspace-muted)]">
              No alerts in this category
            </div>
          ) : (
            filteredNotifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => markNotificationRead(notif.id)}
                className={cn(
                  "flex items-start gap-3 p-3 text-sm transition-colors cursor-pointer",
                  notif.read ? "bg-[var(--workspace-surface)] opacity-75 hover:opacity-100 hover:bg-[var(--workspace-canvas)]" : "bg-[var(--workspace-canvas)] hover:bg-[var(--workspace-soft)]"
                )}
              >
                {/* Icon */}
                <div className="mt-0.5 shrink-0">
                  {notif.severity === "critical" && (
                    <AlertTriangle className="h-4 w-4 text-[#D45F5F]" />
                  )}
                  {notif.severity === "warning" && (
                    <AlertTriangle className="h-4 w-4 text-[#D69A36]" />
                  )}
                  {notif.severity === "info" && (
                    <Info className="h-4 w-4 text-[#438BB5]" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--workspace-text)] truncate">
                      {notif.title}
                    </span>
                    <span className="text-[12px] text-[var(--workspace-muted)] whitespace-nowrap font-mono">
                      {notif.timestamp}
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] text-[var(--workspace-muted)] font-sans leading-relaxed line-clamp-2">
                    {notif.description}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-[12px] font-mono">
                    <span className="text-[var(--workspace-ink)] font-medium">{notif.sourceModule}</span>
                    {notif.actionUrl && (
                      <Link
                        href={notif.actionUrl}
                        onClick={onClose}
                        className="inline-flex items-center gap-1 text-[var(--workspace-accent)] hover:underline font-semibold"
                      >
                        <span>Inspect Dossier</span>
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    )}
                  </div>
                </div>

                {/* Unread indicator */}
                {!notif.read && (
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#D45F5F] mt-1" />
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-[var(--workspace-border)] bg-[var(--workspace-canvas)] px-4 py-2.5 text-center text-[12px]">
          <Link
            href="/incidents"
            onClick={onClose}
            className="font-semibold text-[var(--workspace-ink)] hover:text-[var(--workspace-accent)] transition-colors"
          >
            Open Full Incident Triage Center →
          </Link>
        </div>
      </div>
    </>
  );
}
