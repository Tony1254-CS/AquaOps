"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/store/app-store";

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}
export function UserProfileModal({ isOpen, onClose }: UserProfileModalProps) {
  const { resetToDemoDefaults } = useAppStore();
  const [confirmReset, setConfirmReset] = useState(false);
  const close = () => {
    setConfirmReset(false);
    onClose();
  };
  return (
    <Modal
      isOpen={isOpen}
      onClose={close}
      title="Your demo workspace"
      description="An illustrative operator profile for exploring AquaOps."
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <Button
            variant={confirmReset ? "destructive" : "secondary"}
            size="sm"
            onClick={() => {
              if (!confirmReset) {
                setConfirmReset(true);
                return;
              }
              resetToDemoDefaults();
              close();
            }}
          >
            {confirmReset ? "Confirm reset" : "Reset demo changes"}
          </Button>
          <Button variant="primary" size="sm" onClick={close}>
            Done
          </Button>
        </div>
      }
    >
      <div className="workspace-profile-card">
        <span>TI</span>
        <div>
          <h3>Demo plant engineer</h3>
          <p>Investigation & evidence reviewer</p>
        </div>
      </div>
      <dl className="workspace-profile-details">
        <div>
          <dt>Workspace</dt>
          <dd>Frontend prototype</dd>
        </div>
        <div>
          <dt>Historical source</dt>
          <dd>Published Mendeley dataset</dd>
        </div>
        <div>
          <dt>Scenario records</dt>
          <dd>Illustrative examples</dd>
        </div>
        <div>
          <dt>Changes</dt>
          <dd>Stored in this browser</dd>
        </div>
      </dl>
      <p className="workspace-profile-reset" aria-live="polite">
        {confirmReset
          ? "Resetting removes your local demo edits and restores the original example cases. Select Confirm reset to continue."
          : "Explore the workflow freely. You can restore the example records whenever you want to start again."}
      </p>
    </Modal>
  );
}
