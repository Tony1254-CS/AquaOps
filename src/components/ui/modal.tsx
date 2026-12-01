"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import { Button } from "./button";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
}: ModalProps) {
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#174F49]/25 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />

      {/* Dialog Window */}
      <div
        className={cn(
          "relative w-full rounded-xl border border-[#E1EAE6] bg-[#FFFFFF] p-4 sm:p-6 text-[#263B38] shadow-xl z-10 animate-in fade-in-0 zoom-in-95 duration-150",
          sizeClasses[size]
        )}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E1EAE6] pb-3">
          <div>
            <h2 className="text-sm font-semibold tracking-wide text-[#174F49] flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#38AFA0]" />
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-xs text-[#71847E] leading-relaxed font-sans">
                {description}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#71847E] hover:bg-[#F6F9F8] hover:text-[#263B38] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="py-4 text-xs font-sans leading-relaxed text-[#263B38] max-h-[70vh] overflow-y-auto">
          {children}
        </div>

        {/* Footer */}
        {footer ? (
          <div className="flex items-center justify-end gap-2 border-t border-[#E1EAE6] pt-3">
            {footer}
          </div>
        ) : (
          <div className="flex items-center justify-end gap-2 border-t border-[#E1EAE6] pt-3">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Dismiss
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
