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
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] px-4 py-2.5 text-xs select-none shadow-xs">
      {/* Left: Sensor Gateway heartbeat */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#27845F] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#27845F]" />
          </span>
          <span className="font-semibold text-[#174F49]">
            SCADA Telemetry Hub:
          </span>
          <span className="text-[#27845F] font-mono font-medium">
            SYNCED (Active Feed)
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-[#71847E] text-[11px] font-mono border-l border-[#E1EAE6] pl-4">
          <Server className="h-3.5 w-3.5 text-[#38AFA0]" />
          <span>Gateway: Modbus RTU / MQTT</span>
          <span className="text-[#E1EAE6]">•</span>
          <span className="text-[#263B38] font-medium">18 / 18 Probes Online</span>
        </div>

        <div className="hidden md:flex items-center gap-1.5 text-[#71847E] text-[11px] font-mono border-l border-[#E1EAE6] pl-4">
          <Radio className="h-3 w-3 text-[#38AFA0]" />
          <span>DoE Central Sync:</span>
          <span className="text-[#27845F] font-medium">
            {plant.dischargeComplianceRate}% COMPLIANT
          </span>
        </div>
      </div>

      {/* Right: Manual Poll Action & Data Freshness Tag */}
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-mono text-[#71847E] hidden xl:inline">
          Buffer Latency: <span className="text-[#263B38] font-medium">45ms</span>
        </span>
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="flex items-center gap-1.5 rounded-lg border border-[#E1EAE6] bg-[#F6F9F8] px-2.5 py-1 text-[11px] font-medium text-[#263B38] hover:border-[#38AFA0] hover:text-[#174F49] hover:bg-[#EAF2EF] transition-colors shadow-2xs disabled:opacity-50"
          title="Poll telemetry registers"
        >
          <RefreshCw className={`h-3 w-3 text-[#38AFA0] ${isRefreshing ? "animate-spin" : ""}`} />
          <span>{isRefreshing ? "Polling..." : "Refresh Feed"}</span>
        </button>
      </div>
    </div>
  );
}
