import * as React from "react";
import { cn } from "@/lib/utils";
import { Database, RefreshCw } from "lucide-react";
import { Button } from "./button";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-8 text-center shadow-xs",
        className
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--workspace-soft)] border border-[var(--workspace-tint)] text-[var(--workspace-ink)] mb-3">
        {icon || <Database className="h-6 w-6 text-[var(--workspace-accent)]" />}
      </div>
      <h3 className="text-sm font-semibold text-[var(--workspace-ink)]">
        {title}
      </h3>
      <p className="mt-1 max-w-sm text-sm text-[var(--workspace-muted)] leading-relaxed font-sans">
        {description}
      </p>
      {actionLabel && onAction && (
        <div className="mt-4">
          <Button variant="secondary" size="sm" onClick={onAction}>
            <RefreshCw className="h-3 w-3 mr-1" />
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
