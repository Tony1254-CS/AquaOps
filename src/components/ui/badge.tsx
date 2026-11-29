import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { StatusLevel, IncidentSeverity } from "@/types";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium tracking-wide select-none border",
  {
    variants: {
      variant: {
        default: "bg-[#F6F9F8] text-[#71847E] border-[#E1EAE6]",
        aqua: "bg-[#EAF2EF] text-[#174F49] border-[#B9DED3]",
        ai: "bg-[#EFF6FA] text-[#438BB5] border-[#CEE2EE]",
        emerald: "bg-[#EDF7F2] text-[#27845F] border-[#C5E6D6]",
        amber: "bg-[#FEF9EE] text-[#D69A36] border-[#FBEAC9]",
        red: "bg-[#FDF2F2] text-[#D45F5F] border-[#FAD2D2]",
        neutral: "bg-[#FFFFFF] text-[#71847E] border-[#E1EAE6]",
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
    normal: "bg-[#27845F]",
    warning: "bg-[#D69A36]",
    critical: "bg-[#D45F5F]",
    unknown: "bg-[#71847E]",
    pulse: "bg-[#38AFA0]",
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
    normal: "bg-[#EDF7F2] text-[#27845F] border-[#C5E6D6]",
    warning: "bg-[#FEF9EE] text-[#D69A36] border-[#FBEAC9]",
    critical: "bg-[#FDF2F2] text-[#D45F5F] border-[#FAD2D2]",
    unknown: "bg-[#F6F9F8] text-[#71847E] border-[#E1EAE6]",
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
        "inline-flex items-center gap-2 px-2.5 py-1 rounded-full border text-xs font-medium tracking-tight",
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
      badgeClass: "bg-[#FDF2F2] text-[#D45F5F] border-[#FAD2D2]",
      dotClass: "bg-[#D45F5F]",
      pulse: true,
    },
    warning: {
      label: "Warning P2",
      badgeClass: "bg-[#FEF9EE] text-[#D69A36] border-[#FBEAC9]",
      dotClass: "bg-[#D69A36]",
      pulse: false,
    },
    info: {
      label: "Advisory P3",
      badgeClass: "bg-[#EFF6FA] text-[#438BB5] border-[#CEE2EE]",
      dotClass: "bg-[#438BB5]",
      pulse: false,
    },
    resolved: {
      label: "Verified / Resolved",
      badgeClass: "bg-[#EDF7F2] text-[#27845F] border-[#C5E6D6]",
      dotClass: "bg-[#27845F]",
      pulse: false,
    },
  };

  const current = config[severity];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border",
        current.badgeClass,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", current.dotClass)} />
      {current.label}
    </span>
  );
}
