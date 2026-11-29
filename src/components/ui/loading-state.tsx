import * as React from "react";
import { cn } from "@/lib/utils";
import { Radio } from "lucide-react";
import { Skeleton } from "./skeleton";

export { Skeleton };

export function LoadingState({
  message = "Acquiring ETP telemetry frame...",
  subtext = "Polling Modbus RTU / MQTT Gateway sensors (18/18 channels)",
  className,
}: {
  message?: string;
  subtext?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-8 text-center shadow-xs",
        className
      )}
    >
      <div className="relative flex items-center justify-center mb-4">
        <div className="absolute h-10 w-10 animate-ping rounded-full bg-[#38AFA0]/20" />
        <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#EAF2EF] border border-[#B9DED3] text-[#174F49]">
          <Radio className="h-5 w-5 animate-pulse text-[#38AFA0]" />
        </div>
      </div>
      <h4 className="text-xs font-semibold text-[#174F49]">
        {message}
      </h4>
      <p className="mt-1 text-[11px] text-[#71847E]">
        {subtext}
      </p>
      
      {/* Mini loading bars */}
      <div className="mt-4 flex gap-1 w-32 justify-center">
        <span className="h-1 w-6 rounded-full bg-[#38AFA0] animate-pulse" />
        <span className="h-1 w-6 rounded-full bg-[#38AFA0]/60 animate-pulse delay-100" />
        <span className="h-1 w-6 rounded-full bg-[#38AFA0]/30 animate-pulse delay-200" />
      </div>
    </div>
  );
}
