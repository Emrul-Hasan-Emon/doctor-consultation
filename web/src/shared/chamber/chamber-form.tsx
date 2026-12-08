"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  Controller,
  useForm,
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardBody, CardHeader } from "@/shared/ui/card";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { Input, Select, Textarea } from "@/shared/ui/input";
import { PageBanner } from "@/shared/ui/page-banner";
import { Building2, Pencil, Video } from "lucide-react";
import { Spinner } from "@/shared/ui/spinner";
import { ErrorState } from "@/shared/ui/empty-state";
import { ConfirmDialog } from "@/shared/ui/modal";
import { useToast } from "@/shared/ui/toast";
import { AsyncSelect, type Option } from "@/shared/forms/async-select";
import { BilingualRow } from "@/shared/forms/bilingual-fields";
import { FormError } from "@/shared/forms/form-error";
import { errorMessage, type Api } from "@/shared/lib/api";
import type { Ref } from "@/shared/lib/types";
import type { Chamber, DoctorScheduleOverview } from "./types";
import {
  checkReportRows,
  FeePlanFields,
  feePlanBody,
  feePlanDefaults,
  feePlanShape,
  type FeePlanValues,
} from "./fee-plan-fields";
import { ChamberDetails } from "./chamber-details";
import { ChamberHistoryCard } from "./chamber-history";
import { ScheduleEditor } from "./schedule-editor";
import {
  emptyDays,
  toDrafts,
  toPayloadDays,
  validateSchedule,
  withClashes,
  type DayDraft,
} from "./schedule-utils";

/** What differs between the portals that edit chambers. */
export interface ChamberPortal {
  api: Api;
  /** First segment of its API routes. */
  scope: "admin" | "doctor";
  /** The week of one doctor, for clashes and defaults. */
  schedulePath: (doctorId: number) => string;
  listHref: string;
  editHref: (chamberId: number) => string;
  /** Every change ever made to a chamber. */
  historyHref: (chamberId: number) => string;
  /** The bookings of a saved chamber, shown under its form. */
  bookings?: (chamberId: number) => ReactNode;
  /** A doctor editing their own chambers. */
  self?: Option;
  /** Admin only: pick the doctor, and load one named in the address. */
  searchDoctors?: (search: string) => Promise<Option[]>;
  loadDoctor?: (id: number) => Promise<Option>;
}

const optionSchema = z.object({
  id: z.number(),
  label: z.string(),
  sublabel: z.string().nullish(),
});

const schema = z
  .object({
    doctor: optionSchema.nullable(),
    name: z.string(),
    nameBN: z.string(),
    chamberType: z.enum(["SELF", "HOSPITAL", "ONLINE"]),
    hospital: optionSchema.nullable(),
    divisionId: z.string(),
    districtId: z.string(),
    address: z.string().trim(),
    fee: z.string().regex(/^\d*$/, "Enter a whole number"),
    ...feePlanShape,
    addressBN: z.string(),
    description: z.string(),
    descriptionBN: z.string(),
    advanceBookingDays: z
      .string()
      .refine(
        (v) => /^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 365,
        "Enter a number from 1 to 365",
      ),
    isActive: z.boolean(),
  })
  .superRefine((v, ctx) => {
    checkReportRows(v, ctx);
    if (v.chamberType !== "ONLINE") {
      for (const [path, label] of [
        ["divisionId", "Division"],
        ["districtId", "District"],
        ["address", "Address"],
      ] as const) {
        if (!v[path])
          ctx.addIssue({
            code: "custom",
            path: [path],
            message: `${label} is required`,
          });
      }
    }
    if (!v.doctor)
      ctx.addIssue({
        code: "custom",
        path: ["doctor"],
        message: "Doctor is required",
      });
    if (v.chamberType === "HOSPITAL" && !v.hospital)
      ctx.addIssue({
        code: "custom",
        path: ["hospital"],
        message: "Hospital is required for a hospital chamber",
      });
  });

type FormValues = z.infer<typeof schema>;

const blankToNull = (v: string) => (v.trim() === "" ? null : v.trim());

const searchHospitals =
  ({ api, scope }: ChamberPortal) =>
  async (search: string): Promise<Option[]> => {
    const list = await api<Ref[]>(`${scope}/hospital/options`);
    const q = search.trim().toLowerCase();
    return list
      .filter(
        (h) =>
          !q ||
          h.name.toLowerCase().includes(q) ||
          (h.nameBN ?? "").toLowerCase().includes(q),
      )
      .map((h) => ({ id: h.id, label: h.name, sublabel: h.nameBN }));
  };

function defaultsFor(
  chamber?: Chamber,
  doctor?: Option | null,
  type?: "ONLINE",
): FormValues {
  return {
    doctor: chamber
      ? { id: chamber.doctor.id, label: chamber.doctor.name }
      : (doctor ?? null),
    name: chamber?.name ?? "",
    nameBN: chamber?.nameBN ?? "",
    chamberType: chamber?.chamberType ?? type ?? "SELF",
    hospital: chamber?.hospital
      ? { id: chamber.hospital.id, label: chamber.hospital.name }
      : null,
    divisionId: chamber?.divisionId ? String(chamber.divisionId) : "",
    districtId: chamber?.districtId ? String(chamber.districtId) : "",
    address: chamber?.address ?? "",
    fee: chamber ? String(chamber.fee) : "",
    ...feePlanDefaults(chamber),
    addressBN: chamber?.addressBN ?? "",
    description: chamber?.description ?? "",
    descriptionBN: chamber?.descriptionBN ?? "",
    advanceBookingDays: String(chamber?.advanceBookingDays ?? 30),
    isActive: chamber?.isActive ?? true,
  };
}

function basicBody(v: FormValues) {
  const online = v.chamberType === "ONLINE";
  return {
    chamberType: v.chamberType,
    hospitalId: v.chamberType === "HOSPITAL" ? v.hospital?.id : null,
    name: blankToNull(v.name),
    nameBN: blankToNull(v.nameBN),
    // An online consultation has no place.
    ...(online
      ? {}
      : {
          divisionId: Number(v.divisionId),
          districtId: Number(v.districtId),
          address: v.address.trim(),
          addressBN: blankToNull(v.addressBN),
        }),
    // A blank fee uses the doctor's fee.
    ...(v.fee ? { fee: Number(v.fee) } : {}),
    ...feePlanBody(v),
    description: blankToNull(v.description),
    descriptionBN: blankToNull(v.descriptionBN),
    advanceBookingDays: Number(v.advanceBookingDays),
    isActive: v.isActive,
  };
}

export function ChamberEditor({
  portal,
  chamberId,
  doctorId,
  type,
}: {
  portal: ChamberPortal;
  chamberId?: number;
  doctorId?: number;
  /** Preselects online consultation on a new chamber. */
  type?: "ONLINE";
}) {
  const { api, scope, loadDoctor } = portal;
  // A saved chamber opens as plain facts; Edit opens the form.
  const [editing, setEditing] = useState(false);
  const chamberQuery = useQuery({
    queryKey: ["chamber", chamberId],
    queryFn: () => api<Chamber>(`${scope}/chamber/${chamberId}`),
    enabled: chamberId !== undefined,
  });
  const prefill = useQuery({
    queryKey: ["doctor-option", doctorId],
    queryFn: () => loadDoctor!(doctorId!),
    enabled: chamberId === undefined && doctorId !== undefined && !!loadDoctor,
  });

  if (chamberId !== undefined) {
    if (chamberQuery.error)
      return (
        <ErrorState
          message={errorMessage(chamberQuery.error)}
          onRetry={() => chamberQuery.refetch()}
        />
      );
    if (!chamberQuery.data) return <Spinner />;
    const saved = chamberQuery.data;
    const history = (
      <div className="mt-6">
        <ChamberHistoryCard
          api={api}
          scope={scope}
          chamberId={saved.id}
          viewAllHref={portal.historyHref(saved.id)}
        />
      </div>
    );
    if (editing)
      return (
        <>
          <ChamberForm
            portal={portal}
            chamber={saved}
            onClose={() => setEditing(false)}
          />
          {history}
        </>
      );
    const online = saved.chamberType === "ONLINE";
    return (
      <>
        <PageBanner
          icon={online ? Video : Building2}
          title={saved.name ?? "Unnamed chamber"}
          description={
            portal.self
              ? (saved.hospital?.name ?? undefined)
              : `${saved.doctor.name}${saved.hospital ? ` at ${saved.hospital.name}` : ""}`
          }
          back={{ href: portal.listHref, label: "Chambers" }}
          actions={
            <Button onClick={() => setEditing(true)}>
              <Pencil className="size-4" aria-hidden />
              Edit chamber
            </Button>
          }
        />
        <ChamberDetails chamber={saved} showDoctor={!portal.self} />
        {portal.bookings?.(saved.id)}
        {history}
      </>
    );
  }
  if (prefill.isLoading) return <Spinner />;
  return (
    <ChamberForm
      portal={portal}
      type={type}
      initialDoctor={portal.self ?? prefill.data ?? null}
    />
  );
}

function ChamberForm({
  portal,
  chamber,
  initialDoctor,
  type,
  onClose,
}: {
  portal: ChamberPortal;
  chamber?: Chamber;
  initialDoctor?: Option | null;
  type?: "ONLINE";
  /** Leaves the form for the plain view of a saved chamber. */
  onClose?: () => void;
}) {
  const router = useRouter();
  const toast = useToast();
  const qc = useQueryClient();
  const isEdit = !!chamber;
  const { api, scope, listHref } = portal;

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: defaultsFor(chamber, initialDoctor, type),
  });
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = form;
  const chamberType = useWatch({ control, name: "chamberType" });
  const divisionId = useWatch({ control, name: "divisionId" });
  const doctor = useWatch({ control, name: "doctor" });
  const separateReports =
    useWatch({ control, name: "reportSerialMode" }) === "SEPARATE";

  const divisions = useQuery({
    queryKey: ["geo", "division"],
    queryFn: () => api<Ref[]>(`${scope}/geo/division/options`),
  });
  const districts = useQuery({
    queryKey: ["geo", "district", divisionId],
    queryFn: () =>
      api<Ref[]>(`${scope}/geo/district/options`, {
        query: { divisionId },
      }),
    enabled: !!divisionId,
  });
  // The doctor's week: their defaults, and the hours already taken.
  const week = useQuery({
    queryKey: ["doctor-schedule", doctor?.id],
    queryFn: () => api<DoctorScheduleOverview>(portal.schedulePath(doctor!.id)),
    enabled: !!doctor?.id,
  });
  const defaults = week.data?.doctor;
  const defaultSlot = defaults?.consultationDurationMinutes ?? null;

  // A new chamber starts from the doctor's own fee, follow-up fee and visit
  // length. A value the user changed is left alone when the doctor changes.
  const seeded = useRef<NonNullable<typeof defaults> | null>(null);
  useEffect(() => {
    if (isEdit || !defaults || seeded.current?.id === defaults.id) return;
    const before = seeded.current;
    seeded.current = defaults;
    const fee = form.getValues("fee");
    if (!fee || (before && fee === String(before.fee)))
      setValue("fee", String(defaults.fee));
    const rows = form.getValues("followUps");
    const untouched =
      !rows.length ||
      (before &&
        rows.length === 1 &&
        rows[0].value === "1" &&
        rows[0].unit === "MONTH" &&
        rows[0].fee === String(before.followupFee));
    if (untouched)
      setValue(
        "followUps",
        defaults.followupFee > 0
          ? [{ value: "1", unit: "MONTH", fee: String(defaults.followupFee) }]
          : [],
      );
  }, [isEdit, defaults, form, setValue]);

  // Weekly schedule: part of this page on create, saved separately on edit.
  const [days, setDays] = useState<DayDraft[]>(
    chamber ? toDrafts(chamber.days) : emptyDays(),
  );
  const [showScheduleErrors, setShowScheduleErrors] = useState(false);
  const [scheduleVersion, setScheduleVersion] = useState(0);
  const checked = validateSchedule(days, defaultSlot, separateReports);
  const others = (week.data?.chambers ?? []).filter(
    (c) => c.id !== chamber?.id && c.isActive,
  );
  const clash = withClashes(checked.errors, days, others);
  const scheduleErrors = clash.errors;
  const scheduleValid = checked.valid && clash.clashes === 0;
  const online = chamberType === "ONLINE";
  const whose = portal.self ? "your" : "the doctor's";

  const [confirmDelete, setConfirmDelete] = useState(false);

  const create = useMutation({
    mutationFn: (v: FormValues) =>
      api<Chamber>(`${scope}/chamber`, {
        method: "POST",
        body: {
          ...basicBody(v),
          // A doctor's own routes take the doctor from the session.
          ...(portal.searchDoctors ? { doctorId: v.doctor?.id } : {}),
          hospitalId: v.chamberType === "HOSPITAL" ? v.hospital?.id : undefined,
          days: toPayloadDays(days, separateReports),
        },
      }),
    onSuccess: async (created) => {
      await qc.invalidateQueries({ queryKey: ["chambers"] });
      qc.invalidateQueries({ queryKey: ["doctor"] });
      qc.invalidateQueries({ queryKey: ["chamber-options"] });
      qc.invalidateQueries({ queryKey: ["doctor-schedule"] });
      toast.success("Chamber created");
      router.push(portal.editHref(created.id));
    },
  });

  const update = useMutation({
    mutationFn: (v: FormValues) =>
      api<Chamber>(`${scope}/chamber/${chamber?.id}`, {
        method: "PATCH",
        body: basicBody(v),
      }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["chambers"] });
      await qc.invalidateQueries({ queryKey: ["chamber", chamber?.id] });
      qc.invalidateQueries({ queryKey: ["doctor-schedule"] });
      qc.invalidateQueries({ queryKey: ["chamber-changes"] });
      toast.success("Chamber saved");
      onClose?.();
    },
  });

  const saveSchedule = useMutation({
    mutationFn: () =>
      api<Chamber>(`${scope}/chamber/${chamber?.id}/schedule`, {
        method: "PUT",
        body: { days: toPayloadDays(days, separateReports) },
      }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["chambers"] });
      await qc.invalidateQueries({ queryKey: ["chamber", chamber?.id] });
      qc.invalidateQueries({ queryKey: ["schedule"] });
      qc.invalidateQueries({ queryKey: ["doctor-schedule"] });
      qc.invalidateQueries({ queryKey: ["chamber-changes"] });
      toast.success("Schedule saved");
      setShowScheduleErrors(false);
      setScheduleVersion((v) => v + 1);
    },
  });

  // After a save the server assigns ids to new turns: reload drafts from it.
  const [syncedVersion, setSyncedVersion] = useState(0);
  if (chamber && scheduleVersion !== syncedVersion) {
    setSyncedVersion(scheduleVersion);
    setDays(toDrafts(chamber.days));
  }

  const remove = useMutation({
    mutationFn: () =>
      api<void>(`${scope}/chamber/${chamber?.id}`, { method: "DELETE" }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["chambers"] });
      qc.invalidateQueries({ queryKey: ["schedule"] });
      toast.success("Chamber deleted");
      router.push(listHref);
    },
  });

  const onSubmit = handleSubmit((v) => {
    if (isEdit) {
      update.mutate(v);
      return;
    }
    if (!scheduleValid) {
      setShowScheduleErrors(true);
      toast.error("Fix the weekly schedule errors first");
      return;
    }
    create.mutate(v);
  });

  const onSaveSchedule = () => {
    if (!scheduleValid) {
      setShowScheduleErrors(true);
      return;
    }
    saveSchedule.mutate();
  };

  const pending = create.isPending || update.isPending;

  return (
    <>
      <PageBanner
        icon={online ? Video : Building2}
        title={
          isEdit
            ? (chamber.name ?? "Unnamed chamber")
            : online
              ? "Add online consultation"
              : "Add chamber"
        }
        description={
          !isEdit
            ? "Create a chamber and its weekly schedule"
            : portal.self
              ? (chamber.hospital?.name ?? undefined)
              : `${chamber.doctor.name}${chamber.hospital ? ` at ${chamber.hospital.name}` : ""}`
        }
        back={{ href: listHref, label: "Chambers" }}
        actions={
          isEdit ? (
            <>
              {onClose && (
                <Button variant="secondary" onClick={onClose}>
                  Cancel
                </Button>
              )}
              <Button variant="danger" onClick={() => setConfirmDelete(true)}>
                Delete chamber
              </Button>
            </>
          ) : undefined
        }
      />

      <form onSubmit={onSubmit} noValidate className="space-y-6">
        <Card>
          <CardHeader title="Basic info" />
          <CardBody className="space-y-4">
            {portal.searchDoctors && (
              <Field label="Doctor" required error={errors.doctor?.message}>
                <Controller
                  control={control}
                  name="doctor"
                  render={({ field }) => (
                    <AsyncSelect
                      cacheKey="doctor-options"
                      fetchOptions={portal.searchDoctors!}
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Select doctor"
                      disabled={isEdit}
                      invalid={!!errors.doctor}
                    />
                  )}
                />
              </Field>
            )}

            <BilingualRow
              en={
                <Field label="Name" error={errors.name?.message}>
                  <Input {...register("name")} />
                </Field>
              }
              bn={
                <Field label="Name (Bangla)" error={errors.nameBN?.message}>
                  <Input {...register("nameBN")} />
                </Field>
              }
            />

            <fieldset>
              <legend className="mb-1 text-sm font-medium text-zinc-700">
                Chamber type<span className="ml-0.5 text-red-600">*</span>
              </legend>
              <div className="flex gap-6 text-sm">
                {(["SELF", "HOSPITAL", "ONLINE"] as const).map((t) => (
                  <label key={t} className="flex items-center gap-2">
                    <input
                      type="radio"
                      value={t}
                      // A saved chamber cannot move to or from online.
                      disabled={
                        isEdit &&
                        (t === "ONLINE") !== (chamber.chamberType === "ONLINE")
                      }
                      {...register("chamberType", {
                        onChange: (e) => {
                          if (e.target.value !== "HOSPITAL")
                            setValue("hospital", null);
                        },
                      })}
                    />
                    {t === "SELF"
                      ? "Self (own chamber)"
                      : t === "HOSPITAL"
                        ? "Hospital"
                        : "Online"}
                  </label>
                ))}
              </div>
            </fieldset>

            {chamberType === "HOSPITAL" && (
              <Field label="Hospital" required error={errors.hospital?.message}>
                <Controller
                  control={control}
                  name="hospital"
                  render={({ field }) => (
                    <AsyncSelect
                      cacheKey="hospital-options"
                      fetchOptions={searchHospitals(portal)}
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Select hospital"
                      invalid={!!errors.hospital}
                    />
                  )}
                />
              </Field>
            )}

            {!online && (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Division"
                    required
                    error={errors.divisionId?.message}
                  >
                    <Select
                      // Remounts once the options arrive, so the saved one shows.
                      key={divisions.data ? "ready" : "loading"}
                      invalid={!!errors.divisionId}
                      {...register("divisionId", {
                        onChange: () => setValue("districtId", ""),
                      })}
                    >
                      <option value="">Select division</option>
                      {divisions.data?.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field
                    label="District"
                    required
                    error={errors.districtId?.message}
                  >
                    <Select
                      key={districts.data ? divisionId : "loading"}
                      disabled={!divisionId}
                      invalid={!!errors.districtId}
                      {...register("districtId")}
                    >
                      <option value="">Select district</option>
                      {districts.data?.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </Select>
                  </Field>
                </div>

                <BilingualRow
                  en={
                    <Field
                      label="Address"
                      required
                      error={errors.address?.message}
                    >
                      <Input
                        invalid={!!errors.address}
                        {...register("address")}
                      />
                    </Field>
                  }
                  bn={
                    <Field label="Address (Bangla)">
                      <Input {...register("addressBN")} />
                    </Field>
                  }
                />
              </>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Consultation fee (৳)"
                hint={
                  defaults
                    ? `Blank uses ${whose} fee, ${defaults.fee}`
                    : undefined
                }
                error={errors.fee?.message}
              >
                <Input inputMode="numeric" {...register("fee")} />
              </Field>
            </div>
            <FeePlanFields
              control={control as unknown as Control<FeePlanValues>}
              register={register as unknown as UseFormRegister<FeePlanValues>}
              errors={errors as FieldErrors<FeePlanValues>}
              doctorFollowUpFee={defaults?.followupFee}
            />
            <BilingualRow
              en={
                <Field label="Description">
                  <Textarea {...register("description")} />
                </Field>
              }
              bn={
                <Field label="Description (Bangla)">
                  <Textarea {...register("descriptionBN")} />
                </Field>
              }
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Advance booking days"
                required
                hint="How many days ahead patients can book (1-365)"
                error={errors.advanceBookingDays?.message}
              >
                <Input
                  type="number"
                  min={1}
                  max={365}
                  invalid={!!errors.advanceBookingDays}
                  {...register("advanceBookingDays")}
                />
              </Field>
              <label className="flex items-center gap-2 self-end pb-2 text-sm text-zinc-700">
                <input type="checkbox" {...register("isActive")} />
                Active
              </label>
            </div>

            <FormError error={create.error ?? update.error} />
            {isEdit && (
              <div className="flex justify-end">
                <Button type="submit" loading={pending}>
                  Save changes
                </Button>
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Weekly schedule"
            description={`${
              defaultSlot
                ? `Slot duration defaults to ${whose} ${defaultSlot} minutes when left blank.`
                : portal.self
                  ? "A blank slot duration uses your visit length."
                  : "Pick a doctor to see the default slot duration."
            }${
              isEdit && separateReports
                ? " Report show places are saved with Save schedule."
                : ""
            }`}
            actions={
              isEdit ? (
                <Button
                  onClick={onSaveSchedule}
                  loading={saveSchedule.isPending}
                >
                  Save schedule
                </Button>
              ) : undefined
            }
          />
          {saveSchedule.error && (
            <div className="px-5 pt-4">
              <div
                role="alert"
                className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
              >
                {errorMessage(saveSchedule.error)}
              </div>
            </div>
          )}
          <ScheduleEditor
            days={days}
            onChange={setDays}
            defaultSlot={defaultSlot}
            separateReports={separateReports}
            errors={scheduleErrors}
            // Clashes show as they are typed.
            showErrors={showScheduleErrors || clash.clashes > 0}
          />
        </Card>

        {!isEdit && (
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => router.push(listHref)}>
              Cancel
            </Button>
            <Button type="submit" loading={pending}>
              Create chamber
            </Button>
          </div>
        )}
      </form>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete chamber"
        danger
        confirmLabel="Delete chamber"
        loading={remove.isPending}
        message={
          <>
            <p>
              This soft-deletes the chamber and removes it from booking. It is
              refused while it has appointments that are not finished.
            </p>
            <FormError error={remove.error} />
          </>
        }
        onConfirm={() => remove.mutate()}
        onClose={() => setConfirmDelete(false)}
      />
    </>
  );
}
