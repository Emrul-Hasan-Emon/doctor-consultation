"use client";

import {
  useFieldArray,
  useWatch,
  type Control,
  type UseFormRegister,
  type FieldErrors,
} from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { z } from "zod";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { Input, Select } from "@/shared/ui/input";
import { MAX_WITHIN, type FeeRule, type VisitKind } from "./fee-rules";
import {
  PAYMENT_MODE_HINT,
  PAYMENT_MODE_LABEL,
  type ChamberPaymentMode,
} from "@/shared/payments/types";
import type { ReportSerialMode } from "./types";

const rowSchema = z
  .object({
    value: z.string(),
    unit: z.enum(["DAY", "MONTH"]),
    fee: z.string().regex(/^\d+$/, "Enter a fee, 0 for free"),
  })
  .superRefine((row, ctx) => {
    const max = MAX_WITHIN[row.unit];
    if (!/^\d+$/.test(row.value) || +row.value < 1 || +row.value > max)
      ctx.addIssue({
        code: "custom",
        path: ["value"],
        message: `Enter 1 to ${max}`,
      });
  });

type Row = z.input<typeof rowSchema>;

/** The fee plan part of the chamber form. */
export const feePlanShape = {
  followUps: z.array(rowSchema),
  chargesReportFee: z.boolean(),
  reportSerialMode: z.enum(["SHARED", "SEPARATE"]),
  paymentMode: z.enum(["CASH_ONLY", "CASH_OR_ADVANCE", "ADVANCE_ONLY"]),
  // Checked by checkReportRows: hidden rows must never block saving.
  reports: z.array(
    z.object({
      value: z.string(),
      unit: z.enum(["DAY", "MONTH"]),
      fee: z.string(),
    }),
  ),
};

export function checkReportRows(v: FeePlanValues, ctx: z.RefinementCtx) {
  if (!v.chargesReportFee) return;
  if (!v.reports.length)
    ctx.addIssue({
      code: "custom",
      path: ["chargesReportFee"],
      message: "Add at least one report time frame",
    });
  v.reports.forEach((row, i) => {
    for (const issue of rowSchema.safeParse(row).error?.issues ?? [])
      ctx.addIssue({
        code: "custom",
        path: ["reports", i, ...issue.path],
        message: issue.message,
      });
  });
}

export interface FeePlanValues {
  followUps: Row[];
  chargesReportFee: boolean;
  reportSerialMode: ReportSerialMode;
  paymentMode: ChamberPaymentMode;
  reports: Row[];
}

const toRows = (rules: readonly FeeRule[], kind: VisitKind): Row[] =>
  rules
    .filter((r) => r.kind === kind)
    .map((r) => ({
      value: String(r.withinValue),
      unit: r.withinUnit,
      fee: String(r.fee),
    }));

export const feePlanDefaults = (chamber?: {
  chargesReportFee: boolean;
  reportSerialMode: ReportSerialMode;
  paymentMode?: ChamberPaymentMode;
  feeRules: readonly FeeRule[];
}): FeePlanValues => ({
  followUps: toRows(chamber?.feeRules ?? [], "CONSULTATION"),
  chargesReportFee: chamber?.chargesReportFee ?? false,
  reportSerialMode: chamber?.reportSerialMode ?? "SHARED",
  paymentMode: chamber?.paymentMode ?? "CASH_OR_ADVANCE",
  reports: toRows(chamber?.feeRules ?? [], "REPORT"),
});

export function feePlanBody(v: FeePlanValues) {
  const rules = (rows: Row[], kind: VisitKind): FeeRule[] =>
    rows.map((r) => ({
      kind,
      withinValue: Number(r.value),
      withinUnit: r.unit,
      fee: Number(r.fee),
    }));
  return {
    chargesReportFee: v.chargesReportFee,
    reportSerialMode: v.reportSerialMode,
    paymentMode: v.paymentMode,
    feeRules: [
      ...rules(v.followUps, "CONSULTATION"),
      ...(v.chargesReportFee ? rules(v.reports, "REPORT") : []),
    ],
  };
}

interface Props {
  // The chamber form holds these values among its own.
  control: Control<FeePlanValues>;
  register: UseFormRegister<FeePlanValues>;
  errors: FieldErrors<FeePlanValues>;
  /** The doctor's own follow-up fee, offered on an empty plan. */
  doctorFollowUpFee?: number;
}

function Rows({
  name,
  control,
  register,
  errors,
  addLabel,
  empty,
  suggestion,
}: Omit<Props, "doctorFollowUpFee"> & {
  name: "followUps" | "reports";
  addLabel: string;
  empty: string;
  suggestion?: { label: string; row: Row };
}) {
  const { fields, append, remove } = useFieldArray({ control, name });
  return (
    <div className="flex flex-col gap-3">
      {!fields.length && <p className="text-sm text-zinc-500">{empty}</p>}
      {fields.map((field, i) => {
        const error = errors[name]?.[i];
        return (
          <div
            key={field.id}
            className="grid grid-cols-[1fr_1fr_1fr_auto] items-start gap-3"
          >
            <Field label="Within" error={error?.value?.message}>
              <Input
                inputMode="numeric"
                invalid={!!error?.value}
                {...register(`${name}.${i}.value`)}
              />
            </Field>
            <Field label="Unit">
              <Select {...register(`${name}.${i}.unit`)}>
                <option value="DAY">Days</option>
                <option value="MONTH">Months</option>
              </Select>
            </Field>
            <Field label="Fee (৳)" error={error?.fee?.message}>
              <Input
                inputMode="numeric"
                invalid={!!error?.fee}
                {...register(`${name}.${i}.fee`)}
              />
            </Field>
            <Button
              variant="ghost"
              className="mt-6"
              aria-label="Remove time frame"
              onClick={() => remove(i)}
            >
              <Trash2 className="size-4" aria-hidden />
            </Button>
          </div>
        );
      })}
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="secondary"
          onClick={() => append({ value: "", unit: "DAY", fee: "" })}
        >
          <Plus className="size-4" aria-hidden />
          {addLabel}
        </Button>
        {!fields.length && suggestion && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => append(suggestion.row)}
          >
            {suggestion.label}
          </Button>
        )}
      </div>
    </div>
  );
}

export function FeePlanFields({ doctorFollowUpFee, ...form }: Props) {
  const charges = useWatch({ control: form.control, name: "chargesReportFee" });
  const paymentMode = useWatch({ control: form.control, name: "paymentMode" });
  const reportCount = useWatch({ control: form.control, name: "reports" });
  return (
    <>
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-sm font-bold text-zinc-900">
          Follow-up consultation fees
        </legend>
        <p className="text-xs text-zinc-500">
          Counted from the patient&apos;s last completed consultation in this
          chamber. Outside every time frame the consultation fee applies.
        </p>
        <Rows
          {...form}
          name="followUps"
          addLabel="Add time frame"
          empty="Every consultation costs the consultation fee."
          suggestion={
            doctorFollowUpFee
              ? {
                  label: `Use ৳${doctorFollowUpFee} within 1 month`,
                  row: {
                    value: "1",
                    unit: "MONTH",
                    fee: String(doctorFollowUpFee),
                  },
                }
              : undefined
          }
        />
      </fieldset>
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-sm font-bold text-zinc-900">
          Report show
        </legend>
        <label className="flex items-center gap-2 text-sm text-zinc-700">
          <input type="checkbox" {...form.register("chargesReportFee")} />
          Charge for report show
        </label>
        {charges ? (
          <>
            <p className="text-xs text-zinc-500">
              A report show is possible only inside one of these time frames.
            </p>
            <Rows
              {...form}
              name="reports"
              addLabel="Add report time frame"
              empty="Add at least one time frame."
            />
            {!reportCount?.length && (
              <span role="alert" className="text-xs text-red-600">
                At least one report time frame is needed.
              </span>
            )}
          </>
        ) : (
          <p className="text-xs text-zinc-500">
            Report shows are free, any time after a consultation here. Patients
            still book a serial.
          </p>
        )}
        <Field
          label="Report show serials"
          hint="Separate: each turn numbers report shows in a list of its own, from the turn's start. Set its places in the weekly schedule."
        >
          <Select {...form.register("reportSerialMode")}>
            <option value="SHARED">One list with consultations</option>
            <option value="SEPARATE">A separate list for report shows</option>
          </Select>
        </Field>
      </fieldset>
      <Field label="Payment" hint={PAYMENT_MODE_HINT[paymentMode] ?? undefined}>
        <Select {...form.register("paymentMode")}>
          {(Object.keys(PAYMENT_MODE_LABEL) as ChamberPaymentMode[]).map(
            (m) => (
              <option key={m} value={m}>
                {PAYMENT_MODE_LABEL[m]}
              </option>
            ),
          )}
        </Select>
      </Field>
    </>
  );
}
