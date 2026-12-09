"use client";

import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { X } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Card, CardBody, CardHeader } from "@/shared/ui/card";
import { Field } from "@/shared/ui/field";
import { Input, Select } from "@/shared/ui/input";
import { useToast } from "@/shared/ui/toast";
import { FormError } from "@/shared/forms/form-error";
import { errorMessage } from "@/shared/lib/api";
import { useRxPortal } from "./portal";
import {
  describe,
  HISTORY_TITLE,
  type History,
} from "@/shared/prescription/editor-types";

interface FieldSpec {
  name: string;
  label: string;
  type?: "date" | "number";
  options?: string[];
}

const PATHS: Record<keyof History, string> = {
  vitals: "vitals",
  pastIllness: "past-illness",
  drug: "drug-history",
  family: "family-history",
  menstrual: "menstrual-history",
};

const FIELDS: Record<keyof History, FieldSpec[]> = {
  vitals: [
    { name: "bloodPressure", label: "Blood pressure" },
    { name: "pulseRate", label: "Pulse rate" },
    { name: "temperature", label: "Temperature" },
    { name: "respiratoryRate", label: "Respiratory rate" },
    { name: "spo2", label: "SpO2" },
  ],
  pastIllness: [{ name: "illness", label: "Illness" }],
  drug: [{ name: "drug", label: "Drug already taken" }],
  family: [{ name: "history", label: "Illness in the family" }],
  menstrual: [
    { name: "lmp", label: "Last period", type: "date" },
    { name: "edd", label: "Expected delivery", type: "date" },
    {
      name: "menstrualCycle",
      label: "Cycle",
      options: ["Regular", "Irregular"],
    },
    { name: "gravida", label: "Gravida", type: "number" },
    { name: "para", label: "Para" },
    { name: "alc", label: "ALC" },
    { name: "marriedFor", label: "Married for" },
  ],
};

/**
 * One kind of history on a draft. Unlike the rest of the prescription, an
 * entry is stored the moment it is added.
 */
export function HistorySection({
  diagnosisId,
  kind,
  history,
  onChanged,
}: {
  diagnosisId: number;
  kind: keyof History;
  history: History;
  onChanged: () => Promise<unknown>;
}) {
  const toast = useToast();
  const { api, diagnosis } = useRxPortal();
  const [values, setValues] = useState<Record<string, string>>({});
  const base = `${diagnosis}/${diagnosisId}/${PATHS[kind]}`;
  const filled = Object.entries(values).filter(([, v]) => v.trim());

  const add = useMutation({
    mutationFn: () =>
      api(base, {
        method: "POST",
        body: Object.fromEntries(
          filled.map(([k, v]) => [k, k === "gravida" ? Number(v) : v.trim()]),
        ),
      }),
    onSuccess: async () => {
      await onChanged();
      setValues({});
    },
  });
  const remove = useMutation({
    mutationFn: (id: number) =>
      api<void>(`${base}/${id}`, { method: "DELETE" }),
    onSuccess: onChanged,
    onError: (e) => toast.error(errorMessage(e)),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (filled.length) add.mutate();
  };
  const describeRow = describe[kind] as (row: never) => string;

  return (
    <Card>
      <CardHeader title={HISTORY_TITLE[kind]} />
      <CardBody className="space-y-3">
        <form onSubmit={submit} className="space-y-3">
          <div
            className={
              FIELDS[kind].length > 1
                ? "grid gap-3 sm:grid-cols-3 lg:grid-cols-5"
                : ""
            }
          >
            {FIELDS[kind].map((f) => (
              <Field key={f.name} label={f.label}>
                {f.options ? (
                  <Select
                    value={values[f.name] ?? ""}
                    onChange={(e) =>
                      setValues({ ...values, [f.name]: e.target.value })
                    }
                  >
                    <option value="">Not set</option>
                    {f.options.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </Select>
                ) : (
                  <Input
                    type={f.type}
                    min={f.type === "number" ? 0 : undefined}
                    value={values[f.name] ?? ""}
                    onChange={(e) =>
                      setValues({ ...values, [f.name]: e.target.value })
                    }
                  />
                )}
              </Field>
            ))}
          </div>
          <FormError error={add.error} />
          <Button
            type="submit"
            size="sm"
            variant="secondary"
            disabled={!filled.length}
            loading={add.isPending}
          >
            Add entry
          </Button>
        </form>
        {history[kind].length > 0 && (
          <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-200">
            {history[kind].map((row) => (
              <li
                key={row.id}
                className="flex items-center gap-2 px-3 py-2 text-sm"
              >
                <span className="min-w-0 flex-1">
                  {describeRow(row as never)}
                </span>
                <button
                  type="button"
                  onClick={() => remove.mutate(row.id)}
                  aria-label="Remove entry"
                  className="cursor-pointer rounded p-1 text-zinc-400 hover:text-red-600"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </CardBody>
    </Card>
  );
}
