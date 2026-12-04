import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { StatusLevel, IncidentSeverity } from "@/types";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[12px] font-medium tracking-wide select-none border",
  {
    variants: {
      variant: {
        default: "bg-[var(--workspace-canvas)] text-[var(--workspace-muted)] border-[var(--workspace-border)]",
        aqua: "bg-[var(--workspace-soft)] text-[var(--workspace-ink)] border-[var(--workspace-tint)]",
        ai: "bg-[#EFF6FA] text-[var(--workspace-info)] border-[#CEE2EE]",
        emerald: "bg-[var(--workspace-soft)] text-[var(--workspace-success)] border-[#C5E6D6]",
        amber: "bg-[#FEF9EE] text-[var(--workspace-warning)] border-[#FBEAC9]",
        red: "bg-[#FDF2F2] text-[var(--workspace-danger)] border-[#FAD2D2]",
        neutral: "bg-[var(--workspace-surface)] text-[var(--workspace-muted)] border-[var(--workspace-border)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

// Status Dot
export function StatusDot({
  status,
  pulse = false,
  className,
}: {
  status: StatusLevel | "pulse";
  pulse?: boolean;
  className?: string;
}) {
  const colorMap = {
    normal: "bg-[var(--workspace-success)]",
    warning: "bg-[var(--workspace-warning)]",
    critical: "bg-[var(--workspace-danger)]",
    unknown: "bg-[var(--workspace-muted)]",
    pulse: "bg-[var(--workspace-accent)]",
  };

  return (
    <span className={cn("relative inline-flex h-2 w-2 items-center justify-center", className)}>
      {pulse && (
        <span
          className={cn(
            "absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping",
            colorMap[status]
          )}
        />
      )}
      <span className={cn("relative inline-flex h-2 w-2 rounded-full", colorMap[status])} />
    </span>
  );
}

// Environmental Status Indicator Pill
export function StatusIndicator({
  status,
  label,
  pulse,
  className,
}: {
  status: StatusLevel;
  label?: string;
  pulse?: boolean;
  className?: string;
}) {
  const statusStyles = {
    normal: "bg-[var(--workspace-soft)] text-[var(--workspace-success)] border-[#C5E6D6]",
    warning: "bg-[#FEF9EE] text-[var(--workspace-warning)] border-[#FBEAC9]",
    critical: "bg-[#FDF2F2] text-[var(--workspace-danger)] border-[#FAD2D2]",
    unknown: "bg-[var(--workspace-canvas)] text-[var(--workspace-muted)] border-[var(--workspace-border)]",
  };

  const defaultLabels = {
    normal: "Compliant / Verified",
    warning: "Threshold Drift",
    critical: "Critical Breach",
    unknown: "Telemetry Offline",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 px-2.5 py-1 rounded-full border text-sm font-medium tracking-tight",
        statusStyles[status],
        className
      )}
    >
      <StatusDot status={status} pulse={pulse ?? status === "critical"} />
      <span>{label || defaultLabels[status]}</span>
    </div>
  );
}

export const StatusBadge = StatusIndicator;

// Severity Badge for incidents (P1 Critical, P2 Warning, P3 Info, Resolved)
export function SeverityBadge({
  severity,
  className,
}: {
  severity: IncidentSeverity;
  className?: string;
}) {
  const config = {
    critical: {
      label: "Critical P1",
      badgeClass: "bg-[#FDF2F2] text-[var(--workspace-danger)] border-[#FAD2D2]",
      dotClass: "bg-[var(--workspace-danger)]",
      pulse: true,
    },
    warning: {
      label: "Warning P2",
      badgeClass: "bg-[#FEF9EE] text-[var(--workspace-warning)] border-[#FBEAC9]",
      dotClass: "bg-[var(--workspace-warning)]",
      pulse: false,
    },
    info: {
      label: "Advisory P3",
      badgeClass: "bg-[#EFF6FA] text-[var(--workspace-info)] border-[#CEE2EE]",
      dotClass: "bg-[var(--workspace-info)]",
      pulse: false,
    },
    resolved: {
      label: "Verified / Resolved",
      badgeClass: "bg-[var(--workspace-soft)] text-[var(--workspace-success)] border-[#C5E6D6]",
      dotClass: "bg-[var(--workspace-success)]",
      pulse: false,
    },
  };

  const current = config[severity];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[12px] font-semibold border",
        current.badgeClass,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", current.dotClass)} />
      {current.label}
    </span>
  );
}
