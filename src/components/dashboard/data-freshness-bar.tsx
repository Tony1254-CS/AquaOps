"use client";

import * as React from "react";
import { RefreshCw, Server, Radio } from "lucide-react";
import { useAppStore } from "@/lib/store/app-store";

export function DataFreshnessBar() {
  const { refreshTelemetry, plant } = useAppStore();
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    refreshTelemetry();
    setTimeout(() => setIsRefreshing(false), 600);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] px-4 py-2.5 text-sm select-none shadow-xs">
      {/* Left: Sensor Gateway heartbeat */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--workspace-success)] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--workspace-success)]" />
          </span>
          <span className="font-semibold text-[var(--workspace-ink)]">
            SCADA Telemetry Hub:
          </span>
          <span className="text-[var(--workspace-success)] font-mono font-medium">
            SYNCED (Active Feed)
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-[var(--workspace-muted)] text-[12px] font-mono border-l border-[var(--workspace-border)] pl-4">
          <Server className="h-3.5 w-3.5 text-[var(--workspace-accent)]" />
          <span>Gateway: Modbus RTU / MQTT</span>
          <span className="text-[var(--workspace-border)]">•</span>
          <span className="text-[var(--workspace-text)] font-medium">18 / 18 Probes Online</span>
        </div>

        <div className="hidden md:flex items-center gap-1.5 text-[var(--workspace-muted)] text-[12px] font-mono border-l border-[var(--workspace-border)] pl-4">
          <Radio className="h-3 w-3 text-[var(--workspace-accent)]" />
          <span>DoE Central Sync:</span>
          <span className="text-[var(--workspace-success)] font-medium">
            {plant.dischargeComplianceRate}% COMPLIANT
          </span>
        </div>
      </div>

      {/* Right: Manual Poll Action & Data Freshness Tag */}
      <div className="flex items-center gap-2">
        <span className="text-[12px] font-mono text-[var(--workspace-muted)] hidden xl:inline">
          Buffer Latency: <span className="text-[var(--workspace-text)] font-medium">45ms</span>
        </span>
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="flex items-center gap-1.5 rounded-lg border border-[var(--workspace-border)] bg-[var(--workspace-canvas)] px-2.5 py-1 text-[12px] font-medium text-[var(--workspace-text)] hover:border-[var(--workspace-accent)] hover:text-[var(--workspace-ink)] hover:bg-[var(--workspace-soft)] transition-colors shadow-2xs disabled:opacity-50"
          title="Poll telemetry registers"
        >
          <RefreshCw className={`h-3 w-3 text-[var(--workspace-accent)] ${isRefreshing ? "animate-spin" : ""}`} />
          <span>{isRefreshing ? "Polling..." : "Refresh Feed"}</span>
        </button>
      </div>
    </div>
  );
}
