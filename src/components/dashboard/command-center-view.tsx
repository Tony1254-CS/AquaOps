"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { MetricCard } from "@/components/ui/metric-card";
import { PlantOverview } from "@/components/dashboard/plant-overview";
import { PlantSelector } from "@/components/dashboard/plant-selector";
import { VerifiedFindingCard } from "@/components/dashboard/verified-finding-card";
import { TreatmentTrainSummary } from "@/components/dashboard/treatment-train-summary";
import { TelemetryTrendChart } from "@/components/dashboard/telemetry-trend-chart";
import { RecentIncidentsTable } from "@/components/dashboard/recent-incidents-table";
import { DataFreshnessBar } from "@/components/dashboard/data-freshness-bar";
import { AlertBanner } from "@/components/ui/error-state";
import { Activity } from "lucide-react";
import { useAppStore } from "@/lib/store/app-store";

export function CommandCenterView() {
  const router = useRouter();
  const { kpis, stages, incidents, telemetry24h, setSelectedIncidentId } = useAppStore();
  const [showCriticalAlert, setShowCriticalAlert] = React.useState(true);

  const activeCriticalIncidents = incidents.filter(
    (inc) => inc.severity === "critical" && inc.status !== "resolved" && inc.status !== "verified"
  );

  const handleCardClick = (metricId: string) => {
    if (metricId === "metric-do") {
      setSelectedIncidentId("inc-01");
      router.push("/incidents");
    } else {
      router.push(`/data-studio?metric=${metricId}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Real-time Incident Alert Banner */}
      {showCriticalAlert && activeCriticalIncidents.length > 0 && (
        <AlertBanner
          variant="critical"
          title={`CRITICAL TELEMETRY BREACH: ${activeCriticalIncidents[0].parameterBreached.toUpperCase()} (${activeCriticalIncidents[0].recordedValue})`}
          message={`${activeCriticalIncidents[0].title}. ${activeCriticalIncidents[0].containmentAction}`}
          onDismiss={() => setShowCriticalAlert(false)}
        />
      )}

      {/* Sensor Telemetry Freshness & Gateway Status */}
      <DataFreshnessBar />

      {/* Screen 01: Facility Selection & Anonymized Plant Architecture */}
      <PlantSelector />

      {/* Screen 01: Verified Phase 01 Scientific Finding Card with Direct CTAs */}
      <VerifiedFindingCard />

      {/* Section 1: Plant Overview & Capacity Status */}
      <PlantOverview />

      {/* Section 2: Key Telemetry KPI Metric Cards */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 mb-3">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#38AFA0]" />
            <h3 className="text-xs font-bold uppercase tracking-wide text-[#174F49]">
              Effluent Quality Telemetry & DoE Compliance Bounds
            </h3>
          </div>
          <span className="text-[10px] text-[#71847E] font-mono">
            Click any metric card for deep-dive sensor register
          </span>
        </div>

        <div className="overflow-x-auto pb-1 -mx-0.5 px-0.5">
          <div className="grid grid-cols-6 gap-2.5 min-w-[880px]">
            {kpis.map((metric) => (
              <MetricCard
                key={metric.id}
                metric={metric}
                onClick={() => handleCardClick(metric.id)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Section 3: Treatment Train Sequence Summary */}
      <TreatmentTrainSummary stages={stages} />

      {/* Section 4: 24h Trend Chart */}
      <TelemetryTrendChart data={telemetry24h} />

      {/* Section 5: Recent Incidents Table */}
      <RecentIncidentsTable incidents={incidents} />
    </div>
  );
}
