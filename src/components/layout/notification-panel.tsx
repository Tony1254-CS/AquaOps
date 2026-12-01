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
      <div className="fixed inset-x-3 top-16 sm:inset-x-auto sm:absolute sm:right-0 sm:top-12 z-50 sm:w-96 rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] shadow-xl animate-in fade-in-0 zoom-in-95 duration-150 select-none">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E1EAE6] px-4 py-3">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-[#174F49]" />
            <h3 className="text-xs font-semibold text-[#263B38]">
              Environmental Alerts
            </h3>
            {unreadCount > 0 && (
              <span className="rounded-full bg-[#FDF2F2] px-2 py-0.5 text-[10px] font-mono font-bold text-[#D45F5F] border border-[#FAD2D2]">
                {unreadCount} New
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={markAllNotificationsRead}
              title="Mark all as read"
              className="text-[#71847E] hover:text-[#174F49] p-1.5 rounded-lg hover:bg-[#F6F9F8] transition-colors"
            >
              <CheckCheck className="h-4 w-4" />
            </button>
            <button
              onClick={onClose}
              className="text-[#71847E] hover:text-[#263B38] p-1.5 rounded-lg hover:bg-[#F6F9F8] transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 border-b border-[#E1EAE6] px-4 py-2 bg-[#F6F9F8] text-[11px]">
          <button
            onClick={() => setFilter("all")}
            className={cn(
              "px-2.5 py-1 rounded-md transition-colors font-medium",
              filter === "all"
                ? "bg-[#FFFFFF] text-[#174F49] shadow-xs font-semibold border border-[#E1EAE6]"
                : "text-[#71847E] hover:text-[#263B38]"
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
                : "text-[#71847E] hover:text-[#D45F5F]"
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
                : "text-[#71847E] hover:text-[#D69A36]"
            )}
          >
            Warning
          </button>
        </div>

        {/* Notification List */}
        <div className="max-h-80 overflow-y-auto divide-y divide-[#E1EAE6]">
          {filteredNotifications.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#71847E]">
              No alerts in this category
            </div>
          ) : (
            filteredNotifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => markNotificationRead(notif.id)}
                className={cn(
                  "flex items-start gap-3 p-3 text-xs transition-colors cursor-pointer",
                  notif.read ? "bg-[#FFFFFF] opacity-75 hover:opacity-100 hover:bg-[#F6F9F8]" : "bg-[#F6F9F8] hover:bg-[#EAF2EF]"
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
                    <span className="font-semibold text-[#263B38] truncate">
                      {notif.title}
                    </span>
                    <span className="text-[10px] text-[#71847E] whitespace-nowrap font-mono">
                      {notif.timestamp}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#71847E] font-sans leading-relaxed line-clamp-2">
                    {notif.description}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono">
                    <span className="text-[#174F49] font-medium">{notif.sourceModule}</span>
                    {notif.actionUrl && (
                      <Link
                        href={notif.actionUrl}
                        onClick={onClose}
                        className="inline-flex items-center gap-1 text-[#38AFA0] hover:underline font-semibold"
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
        <div className="border-t border-[#E1EAE6] bg-[#F6F9F8] px-4 py-2.5 text-center text-[11px]">
          <Link
            href="/incidents"
            onClick={onClose}
            className="font-semibold text-[#174F49] hover:text-[#38AFA0] transition-colors"
          >
            Open Full Incident Triage Center →
          </Link>
        </div>
      </div>
    </>
  );
}
