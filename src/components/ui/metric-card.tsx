import { MetricData } from "@/types";
import { cn } from "@/lib/utils";

export interface MetricCardProps {
  metric: MetricData;
  className?: string;
  onClick?: () => void;
}
export function MetricCard({ metric, className, onClick }: MetricCardProps) {
  const minimum = Math.min(...metric.sparkline);
  const range = Math.max(...metric.sparkline) - minimum || 1;
  const points = metric.sparkline
    .map(
      (value, index) =>
        `${4 + (index / Math.max(1, metric.sparkline.length - 1)) * 70},${30 - ((value - minimum) / range) * 24}`,
    )
    .join(" ");
  const statusLabel =
    metric.status === "critical"
      ? "Needs attention"
      : metric.status === "warning"
        ? "Review"
        : "Within scenario range";
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "workspace-metric-card",
        metric.status === "critical" && "is-critical",
        metric.status === "warning" && "is-warning",
        className,
      )}
    >
      <div className="workspace-metric-top">
        <span className="workspace-metric-code">{metric.code}</span>
        <span className="workspace-metric-status">{statusLabel}</span>
      </div>
      <div className="workspace-metric-middle">
        <span className="workspace-metric-value">
          {metric.value}
          <span className="workspace-metric-unit">{metric.unit}</span>
        </span>
        <svg viewBox="0 0 78 36" fill="none" aria-hidden="true">
          <path d="M3 33H75" stroke="#e7eddc" />
          <polyline
            points={points}
            stroke={
              metric.status === "critical"
                ? "#b77763"
                : metric.status === "warning"
                  ? "#b59b68"
                  : "#76985f"
            }
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="workspace-metric-bottom">
        <span>{metric.label}</span>
        <span>Simulated</span>
      </div>
    </button>
  );
}
