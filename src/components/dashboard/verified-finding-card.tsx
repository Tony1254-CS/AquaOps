"use client";

import { useRouter } from "next/navigation";
import { GitBranch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/store/app-store";
import { VERIFIED_PHASE_01_FINDINGS } from "@/lib/historical-data";

export function VerifiedFindingCard() {
  const router = useRouter();
  const {
    selectedFindingId,
    setSelectedFindingId,
    setSelectedIncidentId,
    addToast,
  } = useAppStore();
  const finding =
    VERIFIED_PHASE_01_FINDINGS.find((item) => item.id === selectedFindingId) ||
    VERIFIED_PHASE_01_FINDINGS[0];
  const openWorkbench = () => {
    setSelectedIncidentId("inc-01");
    addToast({
      title: "Investigation example",
      description:
        "Opening an illustrative case. The historical finding remains context, not proof of the incident.",
      type: "info",
    });
    router.push("/investigation?incidentId=inc-01");
  };
  return (
    <section className="workspace-finding">
      <div className="workspace-finding-top">
        <div>
          <GitBranch size={17} />
          <strong>A question worth investigating</strong>
        </div>
        <div
          className="workspace-finding-tabs"
          aria-label="Select historical finding"
        >
          {VERIFIED_PHASE_01_FINDINGS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-label={item.title}
              aria-pressed={finding.id === item.id}
              onClick={() => setSelectedFindingId(item.id)}
            >
              Finding {index + 1}
            </button>
          ))}
        </div>
      </div>
      <div className="workspace-finding-body">
        <div className="workspace-finding-details">
          <h2>{finding.title}</h2>
          <p className="workspace-finding-value">{finding.observedValues}</p>
          <div className="workspace-finding-metadata">
            <span>{finding.period}</span>
            <span>{finding.plantId} train</span>
            <span>{finding.sampleCount} records in analysis</span>
          </div>
          <details>
            <summary>Source, method & limitations</summary>
            <p>{finding.formula}</p>
            <p>{finding.sourceReference}</p>
            <p>{finding.limitations}</p>
            <p>
              An observed association does not establish a root cause or the
              effect of an intervention.
            </p>
          </details>
        </div>
        <div className="workspace-finding-question">
          <span className="workspace-section-label">
            The next useful question
          </span>
          <p>{finding.investigationQuestion}</p>
          <div>
            <Button variant="primary" size="sm" onClick={openWorkbench}>
              Open investigation
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => router.push("/data-studio?tab=evidence_gate")}
            >
              Check the evidence
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
