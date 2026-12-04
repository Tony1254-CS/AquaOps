"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IncidentRecord } from "@/types";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { SeverityBadge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import { AlertTriangle, ChevronRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/lib/store/app-store";

interface RecentIncidentsTableProps {
  incidents: IncidentRecord[];
}

export function RecentIncidentsTable({ incidents }: RecentIncidentsTableProps) {
  const router = useRouter();
  const { setSelectedIncidentId } = useAppStore();
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(5);

  const paginatedIncidents = React.useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return incidents.slice(start, start + pageSize);
  }, [incidents, currentPage, pageSize]);

  const getStatusDisplay = (status: IncidentRecord["status"]) => {
    const config = {
      detected: { label: "Alarm Detected", color: "text-[var(--workspace-danger)] bg-[#FDF2F2] border-[#F5C2C2]" },
      investigating: { label: "Root Cause Analysis", color: "text-[var(--workspace-warning)] bg-[#FEF9EE] border-[#F6E2B3]" },
      containment: { label: "Containment Engaged", color: "text-[var(--workspace-ink)] bg-[var(--workspace-soft)] border-[var(--workspace-tint)]" },
      corrective_action: { label: "CAPA Underway", color: "text-[var(--workspace-info)] bg-[#EFF6FA] border-[#BFDCED]" },
      resolved: { label: "Resolved", color: "text-[var(--workspace-success)] bg-[var(--workspace-soft)] border-[#C5E6D6]" },
      verified: { label: "Retest reviewed", color: "text-[var(--workspace-success)] bg-[var(--workspace-soft)] border-[var(--workspace-success)] font-bold" },
    };
    return config[status];
  };

  const handleInspect = (incId: string) => {
    setSelectedIncidentId(incId);
    router.push(`/incidents?id=${incId}`);
  };

  return (
    <div className="rounded-2xl border border-[var(--workspace-border)] bg-[var(--workspace-surface)] p-5 shadow-xs select-none">
      {/* Table Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[var(--workspace-border)] pb-3 mb-4">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wide text-[var(--workspace-ink)] flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-[var(--workspace-warning)]" />
            Cases that need a closer look.
          </h3>
          <p className="mt-0.5 text-[12px] text-[var(--workspace-muted)] font-sans">
            Illustrative incident scenarios, assigned ownership and review status.
          </p>
        </div>

        <Link
          href="/incidents"
          className="text-sm font-semibold text-[var(--workspace-ink)] hover:text-[var(--workspace-accent)] uppercase tracking-wide flex items-center gap-1 transition-colors"
        >
          <span>View all cases</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto rounded-xl border border-[var(--workspace-border)]">
        <Table className="min-w-[850px]">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[110px]">Incident ID</TableHead>
              <TableHead className="w-[90px]">Severity</TableHead>
              <TableHead>Event Description & Stage</TableHead>
              <TableHead className="w-[150px]">Parameter Breach</TableHead>
              <TableHead className="w-[140px]">Investigation Status</TableHead>
              <TableHead className="w-[140px]">Assigned Tech</TableHead>
              <TableHead className="text-right w-[80px]">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedIncidents.map((inc) => {
              const statusCfg = getStatusDisplay(inc.status);
              return (
                <TableRow
                  key={inc.id}
                  onClick={() => handleInspect(inc.id)}
                  className="group cursor-pointer hover:bg-[var(--workspace-canvas)] transition-colors"
                >
                  {/* Code */}
                  <TableCell
                    className="font-mono text-[var(--workspace-ink)] font-semibold whitespace-nowrap hover:underline"
                  >
                    {inc.incidentCode}
                  </TableCell>

                  {/* Severity */}
                  <TableCell>
                    <SeverityBadge severity={inc.severity} />
                  </TableCell>

                  {/* Title & Stage */}
                  <TableCell className="max-w-[260px] md:max-w-xs">
                    <div
                      title={inc.title}
                      className="font-semibold text-sm text-[var(--workspace-text)] group-hover:text-[var(--workspace-ink)] transition-colors truncate"
                    >
                      {inc.title}
                    </div>
                    <div
                      title={`Stage: ${inc.stageName} • ${inc.train}`}
                      className="text-[12px] text-[var(--workspace-muted)] font-mono mt-0.5 truncate"
                    >
                      Stage: <span className="text-[var(--workspace-text)]">{inc.stageName}</span> • {inc.train}
                    </div>
                  </TableCell>

                  {/* Breached Parameter */}
                  <TableCell>
                    <div className="font-mono text-sm font-bold text-[var(--workspace-danger)]">
                      {inc.recordedValue}
                    </div>
                    <div className="text-[12px] text-[var(--workspace-muted)] font-mono">
                      Limit: {inc.thresholdLimit}
                    </div>
                  </TableCell>

                  {/* Status Tag */}
                  <TableCell>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[12px] font-mono uppercase font-medium border",
                        statusCfg.color
                      )}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {statusCfg.label}
                    </span>
                  </TableCell>

                  {/* Assigned Engineer */}
                  <TableCell className="text-[var(--workspace-text)] text-sm font-medium">
                    {inc.assignedEngineer}
                  </TableCell>

                  {/* Link action */}
                  <TableCell className="text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleInspect(inc.id);
                      }}
                      className="inline-flex items-center justify-center rounded p-1 text-[var(--workspace-muted)] hover:bg-[var(--workspace-soft)] hover:text-[var(--workspace-ink)] transition-colors"
                      title="Inspect incident dossier"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>

        <Pagination
          currentPage={currentPage}
          totalItems={incidents.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
          pageSizeOptions={[5, 10]}
          itemLabel="incidents"
        />
      </div>
    </div>
  );
}
