"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TabItem {
  id: string;
  label: string;
  badge?: string | number;
  icon?: React.ReactNode;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
  className?: string;
}

export function Tabs({ tabs, activeTab, onChange, className }: TabsProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-1 border-b border-[#E1EAE6] bg-[#F6F9F8] p-1 overflow-x-auto select-none rounded-t-lg",
        className
      )}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition-all whitespace-nowrap",
              isActive
                ? "bg-[#FFFFFF] text-[#174F49] border border-[#E1EAE6] shadow-sm font-semibold"
                : "text-[#71847E] hover:text-[#263B38] hover:bg-[#EAF2EF]/50"
            )}
          >
            {tab.icon && <span className="h-3.5 w-3.5">{tab.icon}</span>}
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span
                className={cn(
                  "ml-1 rounded px-1.5 py-0.2 text-[10px] font-mono",
                  isActive
                    ? "bg-[#EAF2EF] text-[#174F49] border border-[#B9DED3]"
                    : "bg-[#E1EAE6]/60 text-[#71847E]"
                )}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
