"use client";

import { motion } from "motion/react";
import { useId } from "react";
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
  const id = useId();
  return (
    <div
      className={cn("workspace-tabs", className)}
      role="group"
      aria-label="Select workspace view"
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          aria-pressed={activeTab === tab.id}
        >
          {tab.icon}
          {tab.label}
          {tab.badge !== undefined && <small>{tab.badge}</small>}
          {activeTab === tab.id && (
            <motion.span
              className="workspace-tab-active"
              layoutId={`tabs-${id}`}
              transition={{ duration: 0.2 }}
            />
          )}
        </button>
      ))}
    </div>
  );
}
