"use client";

import { cn } from "@/shared/lib/cn";
import { STATUS_LABEL } from "@/shared/ui/status-badge";
import type { AppointmentStatus } from "@/shared/lib/types";
import { T } from "@/shared/i18n/translate";

const STATUSES: AppointmentStatus[] = [
  "PENDING",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
];

/** A row of status filters; picking the chosen one again clears it. */
export function StatusChips({
  value,
  onChange,
  withAll = false,
}: {
  value: AppointmentStatus | null;
  onChange: (status: AppointmentStatus | null) => void;
  /** Adds an "All" chip that clears the filter. */
  withAll?: boolean;
}) {
  const chip = (
    key: string,
    label: string,
    selected: boolean,
    onClick: () => void,
  ) => (
    <button
      key={key}
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
        selected
          ? "border-teal-600 bg-teal-600 text-white"
          : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100",
      )}
    >
      <T>{label}</T>
    </button>
  );
  return (
    <div className="mb-4 flex flex-wrap gap-2">
      {withAll && chip("all", "All", value === null, () => onChange(null))}
      {STATUSES.map((s) =>
        chip(s, STATUS_LABEL[s], value === s, () =>
          onChange(value === s ? null : s),
        ),
      )}
    </div>
  );
}
