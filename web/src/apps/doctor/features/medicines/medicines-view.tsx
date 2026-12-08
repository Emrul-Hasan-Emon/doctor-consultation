"use client";

import { useRef, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pill, Plus } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { ListCard } from "@/shared/ui/list-card";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { Field } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import { ConfirmDialog, Modal } from "@/shared/ui/modal";
import { PageBanner } from "@/shared/ui/page-banner";
import { useToast } from "@/shared/ui/toast";
import { AsyncSelect, type Option } from "@/shared/forms/async-select";
import { FormError } from "@/shared/forms/form-error";
import { api, errorMessage } from "@/apps/doctor/lib/api";
import {
  medicineDetail,
  type CatalogMedicine,
  type MedicineLine,
  type SavedMedicine,
} from "@/apps/doctor/lib/prescription";

const USUAL = [
  { key: "frequency", label: "Frequency", placeholder: "1+0+1", max: 255 },
  { key: "duration", label: "Duration", placeholder: "10 days", max: 255 },
  {
    key: "instruction",
    label: "Instruction",
    placeholder: "After meal",
    max: 500,
  },
] as const;

/** Adds a medicine to the list, or changes the usual way of one on it. */
function MedicineModal({
  saved,
  onClose,
}: {
  saved: SavedMedicine | null;
  onClose: () => void;
}) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const found = useRef(new Map<number, CatalogMedicine>());
  const [picked, setPicked] = useState<Option | null>(null);
  const [line, setLine] = useState<MedicineLine>(() => {
    if (!saved) return { brandName: "" };
    const { id: _id, ...rest } = saved;
    void _id;
    return rest;
  });

  const save = useMutation({
    mutationFn: () =>
      api("doctor/medicine/saved", { method: "POST", body: line }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["saved-medicines"] });
      toast.success("Saved");
      onClose();
    },
  });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (line.brandName.trim()) save.mutate();
  };

  return (
    <Modal
      open
      title={saved ? saved.brandName : "Add a medicine"}
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-4">
        {!saved && (
          <>
            <Field label="From the catalog">
              <AsyncSelect
                cacheKey="catalog-medicine"
                value={picked}
                placeholder="Search brand or generic name"
                fetchOptions={async (search) => {
                  const rows = await api<CatalogMedicine[]>("doctor/medicine", {
                    query: { search },
                  });
                  rows.forEach((r) => found.current.set(r.id, r));
                  return rows.map((r) => ({
                    id: r.id,
                    label: [r.brandName, r.strength].filter(Boolean).join(" "),
                    sublabel: r.genericName,
                  }));
                }}
                onChange={(option) => {
                  setPicked(option);
                  const m = option && found.current.get(option.id);
                  if (!m) return;
                  const { id: medicineId, ...details } = m;
                  setLine({ ...line, medicineId, ...details });
                }}
              />
            </Field>
            <Field label="Name" required hint="Type it if not in the catalog">
              <Input
                value={line.brandName}
                maxLength={255}
                onChange={(e) => {
                  setPicked(null);
                  // A typed name is not the catalog medicine any more.
                  setLine({
                    brandName: e.target.value,
                    frequency: line.frequency,
                    duration: line.duration,
                    instruction: line.instruction,
                  });
                }}
              />
            </Field>
          </>
        )}
        {USUAL.map((f) => (
          <Field key={f.key} label={`Usual ${f.label.toLowerCase()}`}>
            <Input
              placeholder={`e.g. ${f.placeholder}`}
              maxLength={f.max}
              value={line[f.key] ?? ""}
              onChange={(e) => setLine({ ...line, [f.key]: e.target.value })}
            />
          </Field>
        ))}
        <FormError error={save.error} />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={!line.brandName.trim()}
            loading={save.isPending}
          >
            Save
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export function MedicinesView() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<SavedMedicine | "new" | null>(null);
  const [removing, setRemoving] = useState<SavedMedicine | null>(null);

  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["saved-medicines"],
    queryFn: () => api<SavedMedicine[]>("doctor/medicine/saved"),
  });
  const remove = useMutation({
    mutationFn: (id: number) =>
      api<void>(`doctor/medicine/saved/${id}`, { method: "DELETE" }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["saved-medicines"] });
      toast.success("Removed");
    },
    onError: (e) => toast.error(errorMessage(e)),
    onSettled: () => setRemoving(null),
  });

  const columns: Column<SavedMedicine>[] = [
    {
      header: "Medicine",
      cell: (m) => (
        <span className="block">
          <span className="block font-semibold text-zinc-900">
            {m.brandName}
          </span>
          <span className="block text-xs text-zinc-500">
            {medicineDetail(m)}
          </span>
        </span>
      ),
    },
    { header: "Frequency", cell: (m) => m.frequency },
    { header: "Duration", cell: (m) => m.duration },
    { header: "Instruction", cell: (m) => m.instruction },
    {
      header: "",
      className: "text-right whitespace-nowrap",
      cell: (m) => (
        <>
          <Button size="sm" variant="ghost" onClick={() => setEditing(m)}>
            Edit
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setRemoving(m)}>
            Remove
          </Button>
        </>
      ),
    },
  ];

  return (
    <>
      <PageBanner
        icon={Pill}
        title="Medicines"
        description="Your own list. These appear first when you prescribe."
        stats={[{ icon: Pill, label: "On your list", value: data?.length }]}
        actions={
          <Button onClick={() => setEditing("new")}>
            <Plus className="size-4" aria-hidden />
            Add medicine
          </Button>
        }
      />
      <ListCard>
        <DataTable
          columns={columns}
          rows={data}
          rowKey={(m) => m.id}
          loading={isLoading}
          error={error ? errorMessage(error) : null}
          onRetry={() => refetch()}
          empty={{
            title: "No medicines on your list",
            description:
              "Add them here, or use the bookmark beside a medicine while writing a prescription.",
          }}
        />
      </ListCard>
      {editing && (
        <MedicineModal
          saved={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={!!removing}
        title="Remove from your list"
        message={`${removing?.brandName ?? ""} stays in the catalog and on past prescriptions.`}
        confirmLabel="Remove"
        danger
        loading={remove.isPending}
        onConfirm={() => removing && remove.mutate(removing.id)}
        onClose={() => setRemoving(null)}
      />
    </>
  );
}
