"use client";

import { useId } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { Button } from "./button";
import { useDialogFocus } from "@/lib/use-dialog-focus";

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
  const titleId = useId();
  const descriptionId = useId();
  const panel = useDialogFocus(isOpen, onClose);
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="workspace-modal-container">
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
            aria-describedby={description ? descriptionId : undefined}
            className={`workspace-modal workspace-modal-${size}`}
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.99 }}
            transition={{ duration: 0.19, ease: "easeOut" }}
          >
            <div className="workspace-dialog-heading">
              <div>
                <h2 id={titleId}>{title}</h2>
                {description && <p id={descriptionId}>{description}</p>}
              </div>
              <button type="button" aria-label="Close dialog" onClick={onClose}>
                <X size={17} />
              </button>
            </div>
            <div className="workspace-dialog-body">{children}</div>
            <div className="workspace-dialog-footer">
              {footer || (
                <Button variant="secondary" size="sm" onClick={onClose}>
                  Close
                </Button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
