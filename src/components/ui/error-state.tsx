import * as React from "react";
import { cn } from "@/lib/utils";
import { AlertTriangle, RefreshCcw, ShieldAlert } from "lucide-react";
import { Button } from "./button";

export interface ErrorStateProps {
  title?: string;
  message: string;
  errorCode?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = "Telemetry Acquisition Offline",
  message,
  errorCode = "ERR_MODBUS_TIMEOUT_NODE_04",
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        "flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-[#F5C2C2] bg-[#FDF2F2] p-8 text-center text-[var(--workspace-text)]",
        className
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--workspace-surface)] border border-[#F5C2C2] text-[var(--workspace-danger)] mb-3 shadow-sm">
        <ShieldAlert className="h-6 w-6" />
      </div>
      <div className="flex items-center gap-2">
        <span className="text-[12px] font-mono uppercase bg-[var(--workspace-surface)] text-[var(--workspace-danger)] px-2 py-0.5 rounded border border-[#F5C2C2]">
          {errorCode}
        </span>
      </div>
      <h3 className="mt-2 text-sm font-semibold text-[var(--workspace-danger)]">
        {title}
      </h3>
      <p className="mt-1 max-w-md text-sm text-[var(--workspace-muted)] leading-relaxed font-sans">
        {message}
      </p>
      {onRetry && (
        <div className="mt-4">
          <Button variant="secondary" size="sm" onClick={onRetry}>
            <RefreshCcw className="h-3 w-3 mr-1" />
            Reconnect Interface
          </Button>
        </div>
      )}
    </div>
  );
}

// Inline alert banner
export function AlertBanner({
  title,
  message,
  variant = "warning",
  onDismiss,
  className,
}: {
  title: string;
  message: string;
  variant?: "warning" | "critical" | "info";
  onDismiss?: () => void;
  className?: string;
}) {
  const styles = {
    warning: "bg-[#FEF9EE] border-[#F6E2B3] text-[var(--workspace-warning)]",
    critical: "bg-[#FDF2F2] border-[#F5C2C2] text-[var(--workspace-danger)]",
    info: "bg-[#EFF6FA] border-[#BFDCED] text-[var(--workspace-info)]",
  };

  return (
    <div
      className={cn(
        "flex items-start justify-between gap-3 rounded-lg border p-3.5 text-sm shadow-xs",
        styles[variant],
        className
      )}
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
        <div>
          <div className="font-semibold">
            {title}
          </div>
          <div className="text-[12px] text-[var(--workspace-text)] font-sans mt-0.5 leading-relaxed">
            {message}
          </div>
        </div>
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="text-[var(--workspace-muted)] hover:text-[var(--workspace-text)] text-[12px] font-mono transition-colors"
        >
          Dismiss
        </button>
      )}
    </div>
  );
}
