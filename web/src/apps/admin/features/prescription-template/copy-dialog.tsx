"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { Select } from "@/shared/ui/input";
import { Modal } from "@/shared/ui/modal";
import { AsyncSelect, type Option } from "@/shared/forms/async-select";
import { FormError } from "@/shared/forms/form-error";
import { chamberLabel } from "@/shared/lib/chamber";
import { api } from "@/apps/admin/lib/api";
import type { ChamberListItem, Paginated } from "@/apps/admin/lib/types";
import { fetchDoctorOptions } from "@/apps/admin/features/appointments/shared";
import type { Loaded } from "./types";

/** Takes over the design of another doctor or chamber. */
export function CopyDialog({
  path,
  query,
  onCopied,
  onClose,
}: {
  /** Of the design being edited, e.g. `admin/prescription-template/4`. */
  path: string;
  query: string;
  onCopied: (next: Loaded) => void;
  onClose: () => void;
}) {
  const [doctor, setDoctor] = useState<Option | null>(null);
  const [chamberId, setChamberId] = useState<number | null>(null);
  const [withBackgrounds, setWithBackgrounds] = useState(false);

  const chambers = useQuery({
    queryKey: ["chambers", "design", doctor?.id],
    queryFn: () =>
      api<Paginated<ChamberListItem>>("admin/chamber", {
        query: { doctorId: doctor!.id, limit: 100 },
      }),
    enabled: !!doctor,
  });
  const copy = useMutation({
    mutationFn: () =>
      api<Loaded>(`${path}/copy${query}`, {
        method: "POST",
        body: {
          fromDoctorId: doctor!.id,
          ...(chamberId ? { fromChamberId: chamberId } : {}),
          withBackgrounds,
        },
      }),
    onSuccess: onCopied,
  });

  return (
    <Modal open title="Copy a design" onClose={onClose}>
      <div className="flex min-h-72 flex-col gap-4">
        <Field label="From doctor" required>
          <AsyncSelect
            cacheKey="design-source"
            fetchOptions={fetchDoctorOptions}
            placeholder="Select a doctor"
            value={doctor}
            onChange={(next) => {
              setDoctor(next);
              setChamberId(null);
            }}
          />
        </Field>
        <Field label="Their design for">
          <Select
            disabled={!doctor}
            value={chamberId ?? ""}
            onChange={(e) => setChamberId(Number(e.target.value) || null)}
          >
            <option value="">All chambers without their own</option>
            {chambers.data?.items.map((c) => (
              <option key={c.id} value={c.id}>
                {chamberLabel(c)}
              </option>
            ))}
          </Select>
        </Field>
        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            className="mt-0.5 size-4 accent-teal-600"
            checked={withBackgrounds}
            onChange={(e) => setWithBackgrounds(e.target.checked)}
          />
          <span>
            Take the pad images too
            <span className="block text-xs text-zinc-500">
              Leave off for another doctor: their pad shows their own name.
            </span>
          </span>
        </label>
        <FormError error={copy.error} />
        <div className="mt-auto flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={!doctor}
            loading={copy.isPending}
            onClick={() => copy.mutate()}
          >
            Copy and save
          </Button>
        </div>
      </div>
    </Modal>
  );
}
