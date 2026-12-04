"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Info, X } from "lucide-react";
import { MetricCard } from "@/components/ui/metric-card";
import { VerifiedFindingCard } from "./verified-finding-card";
import { RecentIncidentsTable } from "./recent-incidents-table";
import { HistoricalOverviewChart } from "./historical-overview-chart";
import { useAppStore } from "@/lib/store/app-store";
import {
  PLANTS_METADATA,
  getHistoricalRecordsForPlant,
} from "@/lib/historical-data";

export function CommandCenterView() {
  const router = useRouter();
  const {
    kpis,
    incidents,
    selectedPlantId,
    setSelectedIncidentId,
    capaActions,
  } = useAppStore();
  const [noticeVisible, setNoticeVisible] = useState(true);
  const metadata = PLANTS_METADATA[selectedPlantId];
  const records = getHistoricalRecordsForPlant(selectedPlantId);
  const openIncidents = incidents.filter(
    (item) => item.status !== "resolved" && item.status !== "verified",
  );
  const handleMetricClick = (id: string) => {
    if (id === "metric-do") {
      setSelectedIncidentId("inc-01");
      router.push("/incidents");
    } else router.push(`/data-studio?tab=sensors&metric=${id}`);
  };

  return (
    <div className="space-y-6">
      <div className="workspace-page-heading">
        <div>
          <h1>A clearer picture of your plant.</h1>
          <p>Keep the records, the questions and the next steps connected.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/data-studio?tab=evidence_gate"
            className="workspace-primary-link"
          >
            Review evidence
          </Link>
        </div>
      </div>
      <div className="workspace-welcome">
        <section className="workspace-overview-summary">
          <span className="workspace-section-label">{metadata.shortName}</span>
          <h2>
            Start with the evidence.
            <br />
            See where it leads.
          </h2>
          <p>
            Published monthly records provide historical context. Illustrative
            cases let you explore the investigation workflow.
          </p>
          <div className="workspace-overview-stats">
            <div>
              <strong>{records.length}</strong>
              <span>Monthly records</span>
            </div>
            <div>
              <strong>
                {openIncidents.length.toString().padStart(2, "0")}
              </strong>
              <span>Open demo cases</span>
            </div>
            <div>
              <strong>
                {capaActions
                  .filter((action) => action.status !== "Completed")
                  .length.toString()
                  .padStart(2, "0")}
              </strong>
              <span>Actions to review</span>
            </div>
          </div>
        </section>
        <section className="workspace-journey-card">
          <span>Your next useful check</span>
          <h2>
            Good questions.
            <br />
            Better investigations.
          </h2>
          <p>
            Validate the observation before considering an explanation. Keep the
            missing evidence in view.
          </p>
          <Link href="/investigation">Open the workbench</Link>
        </section>
      </div>
      <HistoricalOverviewChart />
      <VerifiedFindingCard />
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="workspace-section-label">
              Explore a sample operating scenario
            </span>
            <h2 className="workspace-section-heading mt-2">
              Illustrative plant readings
            </h2>
          </div>
          <Link
            className="workspace-inline-link"
            href="/data-studio?tab=sensors"
          >
            View sample records
          </Link>
        </div>
        {noticeVisible && (
          <div className="workspace-scenario-notice">
            <Info size={16} />
            <p>
              <strong>Demonstration data.</strong> These readings and incident
              cases are simulated. They are separate from the published monthly
              dataset.
            </p>
            <button
              type="button"
              aria-label="Dismiss demonstration notice"
              onClick={() => setNoticeVisible(false)}
            >
              <X size={16} />
            </button>
          </div>
        )}
        <div className="workspace-metric-grid">
          {kpis.map((metric) => (
            <MetricCard
              key={metric.id}
              metric={metric}
              onClick={() => handleMetricClick(metric.id)}
            />
          ))}
        </div>
      </div>
      <RecentIncidentsTable incidents={incidents} />
    </div>
  );
}
