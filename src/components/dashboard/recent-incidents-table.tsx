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
import { AlertTriangle, ChevronRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/lib/store/app-store";

interface RecentIncidentsTableProps {
  incidents: IncidentRecord[];
}

export function RecentIncidentsTable({ incidents }: RecentIncidentsTableProps) {
  const router = useRouter();
  const { setSelectedIncidentId } = useAppStore();

  const getStatusDisplay = (status: IncidentRecord["status"]) => {
    const config = {
      detected: { label: "Alarm Detected", color: "text-[#D45F5F] bg-[#FDF2F2] border-[#F5C2C2]" },
      investigating: { label: "Root Cause Analysis", color: "text-[#D69A36] bg-[#FEF9EE] border-[#F6E2B3]" },
      containment: { label: "Containment Engaged", color: "text-[#174F49] bg-[#EAF2EF] border-[#B9DED3]" },
      corrective_action: { label: "CAPA Underway", color: "text-[#438BB5] bg-[#EFF6FA] border-[#BFDCED]" },
      resolved: { label: "Resolved", color: "text-[#27845F] bg-[#EDF7F2] border-[#C5E6D6]" },
      verified: { label: "DoE Verified", color: "text-[#27845F] bg-[#EDF7F2] border-[#27845F] font-bold" },
    };
    return config[status];
  };

  const handleInspect = (incId: string) => {
    setSelectedIncidentId(incId);
    router.push(`/incidents?id=${incId}`);
  };

  return (
    <div className="rounded-2xl border border-[#E1EAE6] bg-[#FFFFFF] p-5 shadow-xs select-none">
      {/* Table Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#E1EAE6] pb-3 mb-4">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wide text-[#174F49] flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-[#D69A36]" />
            Active & Recent ETP Incident Log
          </h3>
          <p className="mt-0.5 text-[11px] text-[#71847E] font-sans">
            Real-time threshold breaches, operational upsets, and regulatory compliance investigations
          </p>
        </div>

        <Link
          href="/incidents"
          className="text-xs font-semibold text-[#174F49] hover:text-[#38AFA0] uppercase tracking-wide flex items-center gap-1 transition-colors"
        >
          <span>Open Incident Center</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto">
        <Table>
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
            {incidents.slice(0, 5).map((inc) => {
              const statusCfg = getStatusDisplay(inc.status);
              return (
                <TableRow key={inc.id} className="group">
                  {/* Code */}
                  <TableCell
                    onClick={() => handleInspect(inc.id)}
                    className="font-mono text-[#174F49] font-semibold whitespace-nowrap cursor-pointer hover:underline"
                  >
                    {inc.incidentCode}
                  </TableCell>

                  {/* Severity */}
                  <TableCell>
                    <SeverityBadge severity={inc.severity} />
                  </TableCell>

                  {/* Title & Stage */}
                  <TableCell onClick={() => handleInspect(inc.id)} className="cursor-pointer">
                    <div className="font-semibold text-[#263B38] group-hover:text-[#174F49] transition-colors">
                      {inc.title}
                    </div>
                    <div className="text-[10px] text-[#71847E] font-mono mt-0.5">
                      Stage: <span className="text-[#263B38]">{inc.stageName}</span> • {inc.train}
                    </div>
                  </TableCell>

                  {/* Breached Parameter */}
                  <TableCell>
                    <div className="font-mono text-xs font-bold text-[#D45F5F]">
                      {inc.recordedValue}
                    </div>
                    <div className="text-[10px] text-[#71847E] font-mono">
                      Limit: {inc.thresholdLimit}
                    </div>
                  </TableCell>

                  {/* Status Tag */}
                  <TableCell>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono uppercase font-medium border",
                        statusCfg.color
                      )}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {statusCfg.label}
                    </span>
                  </TableCell>

                  {/* Assigned Engineer */}
                  <TableCell className="text-[#263B38] text-xs">
                    {inc.assignedEngineer}
                  </TableCell>

                  {/* Link action */}
                  <TableCell className="text-right">
                    <button
                      onClick={() => handleInspect(inc.id)}
                      className="inline-flex items-center justify-center rounded p-1 text-[#71847E] hover:bg-[#F6F9F8] hover:text-[#174F49] transition-colors"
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
      </div>
    </div>
  );
}
