"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  badge?: {
    label: string;
    variant?: "critical" | "warning" | "success" | "info" | "neutral";
  };
  size?: "md" | "lg" | "xl";
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function Drawer({
  isOpen,
  onClose,
  title,
  subtitle,
  badge,
  size = "lg",
  children,
  footer,
}: DrawerProps) {
  // Close on Escape key
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll when open
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const sizeClasses = {
    md: "max-w-md",
    lg: "max-w-xl",
    xl: "max-w-2xl",
  }[size];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-xs transition-opacity duration-300 animate-in fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-4 sm:pl-10">
        <div
          className={cn(
            "w-screen bg-[#FFFFFF] shadow-2xl flex flex-col border-l border-[#E1EAE6] transition-transform duration-300 ease-out animate-in slide-in-from-right",
            sizeClasses
          )}
        >
          {/* Header */}
          <div className="flex items-start justify-between border-b border-[#E1EAE6] px-4 py-4 sm:px-6 sm:py-5 bg-[#FFFFFF]">
            <div className="space-y-1 pr-4">
              <div className="flex items-center gap-2.5">
                <h2 className="text-base font-bold text-[#174F49] tracking-tight">
                  {title}
                </h2>
                {badge && (
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase",
                      badge.variant === "critical" &&
                        "bg-[#FDF2F2] text-[#D45F5F] border border-[#FAD2D2]",
                      badge.variant === "warning" &&
                        "bg-[#FEF9EE] text-[#D69A36] border border-[#FBEAC9]",
                      badge.variant === "success" &&
                        "bg-[#EDF7F2] text-[#27845F] border border-[#C5E6D6]",
                      badge.variant === "info" &&
                        "bg-[#EFF6FA] text-[#438BB5] border border-[#BFDCED]",
                      (!badge.variant || badge.variant === "neutral") &&
                        "bg-[#F6F9F8] text-[#71847E] border border-[#E1EAE6]"
                    )}
                  >
                    {badge.label}
                  </span>
                )}
              </div>
              {subtitle && (
                <p className="text-xs text-[#71847E] font-sans leading-relaxed">
                  {subtitle}
                </p>
              )}
            </div>

            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#71847E] hover:bg-[#F6F9F8] hover:text-[#263B38] transition-colors"
              title="Close drawer (Esc)"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Scrollable Content Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#FFFFFF]">
            {children}
          </div>

          {/* Sticky Footer */}
          {footer && (
            <div className="border-t border-[#E1EAE6] bg-[#F6F9F8]/80 backdrop-blur-xs px-6 py-4 flex items-center justify-end gap-2.5">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
