"use client";

import * as React from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import {
  Shield,
  Award,
  Clock,
  Building,
  RotateCcw,
} from "lucide-react";
import { useAppStore } from "@/lib/store/app-store";

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function UserProfileModal({ isOpen, onClose }: UserProfileModalProps) {
  const { resetToDemoDefaults } = useAppStore();

  const handleReset = () => {
    if (confirm("Reset AquaOps platform data back to initial demo factory baseline?")) {
      resetToDemoDefaults();
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Operator Profile & Certifications"
      description="Operational role, environmental license, and active shift status."
      size="md"
      footer={
        <div className="flex w-full items-center justify-between">
          <Button
            variant="outline"
            size="xs"
            onClick={handleReset}
            className="text-[#D69A36] border-[#F6E2B3] hover:bg-[#FEF9EE]"
          >
            <RotateCcw className="h-3 w-3 mr-1" />
            Reset Demo Data
          </Button>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Profile Card Header */}
        <div className="flex items-center gap-3.5 rounded-xl border border-[#E1EAE6] bg-[#EAF2EF]/60 p-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#174F49] text-white font-bold text-base font-mono shadow-xs">
            TI
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-[#263B38] tracking-tight">
                Engr. Tariqul Islam
              </h4>
              <span className="bg-[#EDF7F2] text-[#27845F] border border-[#C5E6D6] px-2.5 py-0.5 rounded-full text-[10px] font-semibold">
                On Duty
              </span>
            </div>
            <p className="text-xs text-[#174F49] font-medium mt-0.5">
              Lead ETP Process Engineer & Senior Chemist
            </p>
            <p className="text-[11px] text-[#71847E] font-mono mt-0.5">
              Badge #ETP-BD-4420 • Environmental Engineering Dept.
            </p>
          </div>
        </div>

        {/* Credentials Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-3.5 shadow-xs">
            <div className="flex items-center gap-1.5 text-[#71847E] mb-1">
              <Building className="h-4 w-4 text-[#38AFA0]" />
              <span className="text-[11px] font-medium uppercase tracking-wider">Assigned Facility</span>
            </div>
            <div className="text-[#263B38] font-semibold">Apex Textile Mills Ltd</div>
            <div className="text-[11px] text-[#71847E]">Central Biological ETP Unit #02</div>
          </div>

          <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-3.5 shadow-xs">
            <div className="flex items-center gap-1.5 text-[#71847E] mb-1">
              <Clock className="h-4 w-4 text-[#38AFA0]" />
              <span className="text-[11px] font-medium uppercase tracking-wider">Shift Schedule</span>
            </div>
            <div className="text-[#263B38] font-semibold">Shift A (Morning 06:00 - 14:00)</div>
            <div className="text-[11px] text-[#27845F] font-medium">02h 35m Remaining</div>
          </div>

          <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-3.5 shadow-xs">
            <div className="flex items-center gap-1.5 text-[#71847E] mb-1">
              <Award className="h-4 w-4 text-[#D69A36]" />
              <span className="text-[11px] font-medium uppercase tracking-wider">DoE Regulatory License</span>
            </div>
            <div className="text-[#263B38] font-semibold">Class 1 Industrial Wastewater</div>
            <div className="text-[11px] text-[#71847E] font-mono">Cert: DOE-BD-WW-2024-098</div>
          </div>

          <div className="rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-3.5 shadow-xs">
            <div className="flex items-center gap-1.5 text-[#71847E] mb-1">
              <Shield className="h-4 w-4 text-[#38AFA0]" />
              <span className="text-[11px] font-medium uppercase tracking-wider">Clearances</span>
            </div>
            <div className="text-[#263B38] font-semibold">Incident Commander</div>
            <div className="text-[11px] text-[#71847E]">Dosing Override & Flight Blackbox</div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
