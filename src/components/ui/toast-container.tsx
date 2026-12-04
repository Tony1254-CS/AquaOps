"use client";

import * as React from "react";
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from "lucide-react";
import { useAppStore } from "@/lib/store/app-store";

export function ToastContainer() {
  const { toasts, removeToast } = useAppStore();

  if (!toasts.length) return null;

  const getToastIcon = (type: string) => {
    switch (type) {
      case "success":
        return <CheckCircle2 className="h-4 w-4 text-[var(--workspace-success)] shrink-0" />;
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-[var(--workspace-warning)] shrink-0" />;
      case "error":
        return <AlertCircle className="h-4 w-4 text-[var(--workspace-danger)] shrink-0" />;
      default:
        return <Info className="h-4 w-4 text-[var(--workspace-info)] shrink-0" />;
    }
  };

  const getToastStyle = (type: string) => {
    switch (type) {
      case "success":
        return "border-l-4 border-l-[var(--workspace-success)] border-t border-r border-b border-[#C5E6D6] bg-[var(--workspace-surface)]";
      case "warning":
        return "border-l-4 border-l-[var(--workspace-warning)] border-t border-r border-b border-[#F6E2B3] bg-[var(--workspace-surface)]";
      case "error":
        return "border-l-4 border-l-[var(--workspace-danger)] border-t border-r border-b border-[#F5C2C2] bg-[var(--workspace-surface)]";
      default:
        return "border-l-4 border-l-[var(--workspace-info)] border-t border-r border-b border-[#BFDCED] bg-[var(--workspace-surface)]";
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl shadow-lg transition-all duration-200 animate-in slide-in-from-bottom-5 ${getToastStyle(
            toast.type
          )}`}
        >
          {getToastIcon(toast.type)}
          <div className="flex-1 min-w-0">
            <h5 className="text-sm font-bold text-[var(--workspace-text)] leading-tight">
              {toast.title}
            </h5>
            {toast.description && (
              <p className="text-[12px] text-[var(--workspace-muted)] font-sans mt-0.5 leading-snug">
                {toast.description}
              </p>
            )}
          </div>
          <button
            onClick={() => removeToast(toast.id)}
            className="text-[var(--workspace-muted)] hover:text-[var(--workspace-text)] p-0.5 rounded transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
