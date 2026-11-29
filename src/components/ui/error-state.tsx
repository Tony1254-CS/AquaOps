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
        "flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-[#F5C2C2] bg-[#FDF2F2] p-8 text-center text-[#263B38]",
        className
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFFFFF] border border-[#F5C2C2] text-[#D45F5F] mb-3 shadow-sm">
        <ShieldAlert className="h-6 w-6" />
      </div>
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-mono uppercase bg-[#FFFFFF] text-[#D45F5F] px-2 py-0.5 rounded border border-[#F5C2C2]">
          {errorCode}
        </span>
      </div>
      <h3 className="mt-2 text-xs font-semibold text-[#D45F5F]">
        {title}
      </h3>
      <p className="mt-1 max-w-md text-xs text-[#71847E] leading-relaxed font-sans">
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
    warning: "bg-[#FEF9EE] border-[#F6E2B3] text-[#D69A36]",
    critical: "bg-[#FDF2F2] border-[#F5C2C2] text-[#D45F5F]",
    info: "bg-[#EFF6FA] border-[#BFDCED] text-[#438BB5]",
  };

  return (
    <div
      className={cn(
        "flex items-start justify-between gap-3 rounded-lg border p-3.5 text-xs shadow-xs",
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
          <div className="text-[11px] text-[#263B38] font-sans mt-0.5 leading-relaxed">
            {message}
          </div>
        </div>
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="text-[#71847E] hover:text-[#263B38] text-[10px] font-mono transition-colors"
        >
          Dismiss
        </button>
      )}
    </div>
  );
}
