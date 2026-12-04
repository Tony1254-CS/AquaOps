"use client";

import { useId } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useDialogFocus } from "@/lib/use-dialog-focus";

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
  const titleId = useId();
  const subtitleId = useId();
  const panel = useDialogFocus(isOpen, onClose);
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="workspace-drawer-container">
          <motion.div
            className="workspace-dialog-backdrop"
            aria-hidden="true"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            ref={panel}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={subtitle ? subtitleId : undefined}
            className={`workspace-drawer workspace-drawer-${size}`}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.24, ease: [0.2, 0.65, 0.3, 1] }}
          >
            <div className="workspace-dialog-heading">
              <div>
                <h2 id={titleId}>{title}</h2>
                {subtitle && <p id={subtitleId}>{subtitle}</p>}
                {badge && (
                  <span
                    className={`workspace-drawer-badge is-${badge.variant || "neutral"}`}
                  >
                    {badge.label}
                  </span>
                )}
              </div>
              <button type="button" aria-label="Close drawer" onClick={onClose}>
                <X size={17} />
              </button>
            </div>
            <div className="workspace-dialog-body">{children}</div>
            {footer && <div className="workspace-dialog-footer">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
