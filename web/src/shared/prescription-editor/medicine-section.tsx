"use client";

import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bookmark, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Card, CardBody, CardHeader } from "@/shared/ui/card";
import { Field } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import { useToast } from "@/shared/ui/toast";
import { AsyncSelect } from "@/shared/forms/async-select";
import { errorMessage } from "@/shared/lib/api";
import { useRxPortal } from "./portal";
import {
  medicineDetail,
  type CatalogMedicine,
  type MedicineLine,
  type SavedMedicine,
} from "@/shared/prescription/editor-types";

const FIELDS = [
  { key: "frequency", label: "Frequency", placeholder: "1+0+1", max: 255 },
  { key: "duration", label: "Duration", placeholder: "10 days", max: 255 },
  {
    key: "instruction",
    label: "Instruction",
    placeholder: "After meal",
    max: 500,
  },
] as const;

export function MedicineSection({
  medicines,
  onChange,
}: {
  medicines: MedicineLine[];
  onChange: (medicines: MedicineLine[]) => void;
}) {
  const toast = useToast();
  const { api, catalog, savedMedicines, scope } = useRxPortal();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  // The picker returns only an id and a label, so keep what was found.
  const found = useRef(new Map<number, CatalogMedicine>());

  const saved = useQuery({
    queryKey: ["saved-medicines", scope],
    queryFn: () => api<SavedMedicine[]>(savedMedicines, { query: scope }),
  });
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ["saved-medicines", scope] });
  const keep = useMutation({
    mutationFn: (m: MedicineLine) =>
      api(savedMedicines, { method: "POST", body: m, query: scope }),
    onSuccess: async () => {
      await refresh();
      toast.success("Saved to your medicines");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const forget = useMutation({
    mutationFn: (id: number) =>
      api<void>(`${savedMedicines}/${id}`, { method: "DELETE", query: scope }),
    onSuccess: refresh,
    onError: (e) => toast.error(errorMessage(e)),
  });

  const add = (line: MedicineLine) => onChange([...medicines, line]);
  const patch = (index: number, values: Partial<MedicineLine>) =>
    onChange(medicines.map((m, i) => (i === index ? { ...m, ...values } : m)));
  const addTyped = () => {
    if (!name.trim()) return;
    add({ brandName: name.trim() });
    setName("");
  };

  return (
    <Card>
      <CardHeader title="Medicines" />
      <CardBody className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="From the catalog">
            <AsyncSelect
              cacheKey="catalog-medicine"
              value={null}
              placeholder="Search brand or generic name"
              fetchOptions={async (search) => {
                const rows = await api<CatalogMedicine[]>(catalog, {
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
                const m = option && found.current.get(option.id);
                if (!m) return;
                const { id: medicineId, ...details } = m;
                add({ medicineId, ...details });
              }}
            />
          </Field>
          <Field label="Or type a name">
            <div className="flex gap-2">
              <Input
                value={name}
                maxLength={255}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTyped();
                  }
                }}
              />
              <Button
                variant="secondary"
                disabled={!name.trim()}
                onClick={addTyped}
              >
                <Plus className="size-4" aria-hidden />
                Add
              </Button>
            </div>
          </Field>
        </div>

        {!!saved.data?.length && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-zinc-400">
              My medicines
            </span>
            {saved.data.map(({ id, ...line }) => (
              <span
                key={id}
                className="inline-flex items-center rounded-full border border-zinc-200 text-xs"
              >
                <button
                  type="button"
                  onClick={() => add(line)}
                  className="cursor-pointer rounded-l-full py-1 pl-3 pr-1.5 font-medium text-zinc-700 hover:text-teal-700"
                >
                  {line.brandName}
                  {line.frequency && ` (${line.frequency})`}
                </button>
                <button
                  type="button"
                  onClick={() => forget.mutate(id)}
                  aria-label={`Remove ${line.brandName} from my medicines`}
                  className="cursor-pointer rounded-r-full py-1 pr-2 text-zinc-300 hover:text-red-600"
                >
                  <X className="size-3" aria-hidden />
                </button>
              </span>
            ))}
          </div>
        )}

        {medicines.length === 0 ? (
          <p className="text-sm text-zinc-500">No medicines yet.</p>
        ) : (
          <ol className="space-y-3">
            {medicines.map((m, index) => (
              <li key={index} className="rounded-lg border border-zinc-200 p-3">
                <div className="mb-2 flex items-start gap-2">
                  <p className="min-w-0 flex-1 text-sm">
                    <span className="font-semibold text-zinc-900">
                      {index + 1}. {m.brandName}
                    </span>
                    <span className="block text-xs text-zinc-500">
                      {medicineDetail(m)}
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={() => keep.mutate(m)}
                    aria-label={`Save ${m.brandName} to my medicines`}
                    title="Save to my medicines with these instructions"
                    className="cursor-pointer rounded p-1 text-zinc-400 hover:text-teal-700"
                  >
                    <Bookmark className="size-4" aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChange(medicines.filter((_, i) => i !== index))
                    }
                    aria-label={`Remove ${m.brandName}`}
                    className="cursor-pointer rounded p-1 text-zinc-400 hover:text-red-600"
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>
                <div className="grid gap-2 sm:grid-cols-[1fr_1fr_2fr]">
                  {FIELDS.map((f) => (
                    <Input
                      key={f.key}
                      aria-label={`${f.label} of ${m.brandName}`}
                      placeholder={`${f.label}, e.g. ${f.placeholder}`}
                      maxLength={f.max}
                      value={m[f.key] ?? ""}
                      onChange={(e) =>
                        patch(index, { [f.key]: e.target.value })
                      }
                    />
                  ))}
                </div>
              </li>
            ))}
          </ol>
        )}
      </CardBody>
    </Card>
  );
}
