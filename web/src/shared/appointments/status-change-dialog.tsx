"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { Textarea } from "@/shared/ui/input";
import { Modal } from "@/shared/ui/modal";
import type { ChangeableStatus } from "./status";

const TEXT: Record<
  ChangeableStatus,
  { title: string; message: string; label: string }
> = {
  CONFIRMED: {
    title: "Confirm appointment",
    message: "The patient's booking is accepted and stays on the calendar.",
    label: "Confirm",
  },
  IN_PROGRESS: {
    title: "Start consultation",
    message: "The patient is with the doctor now.",
    label: "Start",
  },
  ON_HOLD: {
    title: "Put on hold",
    message: "The consultation is paused and can be resumed later.",
    label: "Put on hold",
  },
  COMPLETED: {
    title: "Mark as completed",
    message:
      "The visit is recorded as done. The status cannot be changed afterwards.",
    label: "Mark completed",
  },
  NO_SHOW: {
    title: "Mark as no-show",
    message:
      "The patient is recorded as not having turned up. The status cannot be changed afterwards.",
    label: "Mark no-show",
  },
};

/**
 * Asks to confirm a status change and takes an optional note, which is kept
 * in the appointment's status history and shown to everyone who sees it.
 */
export function StatusChangeDialog({
  status,
  loading,
  onConfirm,
  onClose,
}: {
  /** The status being moved to; null keeps the dialog closed. */
  status: ChangeableStatus | null;
  loading?: boolean;
  onConfirm: (status: ChangeableStatus, note: string) => void;
  onClose: () => void;
}) {
  return (
    <Modal
      open={status !== null}
      title={status ? TEXT[status].title : ""}
      onClose={onClose}
      size="sm"
    >
      {status && (
        <Body
          key={status}
          status={status}
          loading={loading}
          onConfirm={onConfirm}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}

function Body({
  status,
  loading,
  onConfirm,
  onClose,
}: {
  status: ChangeableStatus;
  loading?: boolean;
  onConfirm: (status: ChangeableStatus, note: string) => void;
  onClose: () => void;
}) {
  const [note, setNote] = useState("");
  const text = TEXT[status];
  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-600">{text.message}</p>
      <Field label="Note (optional)" hint="Kept in the status history.">
        <Textarea
          value={note}
          maxLength={255}
          onChange={(e) => setNote(e.target.value)}
        />
      </Field>
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          loading={loading}
          onClick={() => onConfirm(status, note.trim())}
        >
          {text.label}
        </Button>
      </div>
    </div>
  );
}
