"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardBody } from "@/shared/ui/card";
import { PageHeader } from "@/shared/ui/page-header";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { Input, Select, Textarea } from "@/shared/ui/input";
import { Spinner } from "@/shared/ui/spinner";
import { ErrorState } from "@/shared/ui/empty-state";
import { useToast } from "@/shared/ui/toast";
import { AsyncMultiSelect, type Option } from "@/shared/forms/async-select";
import {
  ImageField,
  NO_CHANGE,
  saveImage,
  type ImageChange,
} from "@/apps/admin/components/image-field";
import { bilingual } from "@/shared/lib/format";
import { BilingualRow } from "@/shared/forms/bilingual-fields";
import { FormError } from "@/shared/forms/form-error";
import {
  useDistricts,
  useDivisions,
} from "@/apps/admin/components/select-options";
import { api, errorMessage } from "@/apps/admin/lib/api";
import type { Doctor, Patient } from "@/apps/admin/lib/types";
import { fetchDoctorOptions } from "./doctor-options";

const schema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  nameBN: z.string().trim(),
  mobile: z.string().trim().min(1, "Mobile is required"),
  divisionId: z.string().min(1, "Division is required"),
  districtId: z.string().min(1, "District is required"),
  address: z.string().trim(),
  addressBN: z.string().trim(),
  isActive: z.boolean(),
  doctors: z.array(
    z.object({
      id: z.number(),
      label: z.string(),
      sublabel: z.string().nullish(),
    }),
  ),
});
type Values = z.infer<typeof schema>;

const orNull = (s: string) => (s ? s : null);

function FormBody({
  patient,
  initialDoctor,
}: {
  patient?: Patient;
  /** Chosen beforehand, from the doctor's own page. */
  initialDoctor?: Option | null;
}) {
  const router = useRouter();
  const toast = useToast();
  const qc = useQueryClient();
  const editing = !!patient;
  const [photo, setPhoto] = useState<ImageChange>(NO_CHANGE);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: patient?.name ?? "",
      nameBN: patient?.nameBN ?? "",
      mobile: patient?.mobile ?? "",
      divisionId: patient ? String(patient.divisionId) : "",
      districtId: patient ? String(patient.districtId) : "",
      address: patient?.address ?? "",
      addressBN: patient?.addressBN ?? "",
      isActive: patient?.isActive ?? true,
      doctors:
        patient?.doctors.map((d) => ({ id: d.doctorId, label: d.name })) ??
        (initialDoctor ? [initialDoctor] : []),
    },
  });

  const divisionId = useWatch({ control, name: "divisionId" });
  const divisions = useDivisions();
  const districts = useDistricts(divisionId ? Number(divisionId) : null);

  const save = useMutation({
    mutationFn: async (v: Values) => {
      const base = {
        name: v.name,
        nameBN: orNull(v.nameBN),
        mobile: v.mobile,
        divisionId: Number(v.divisionId),
        districtId: Number(v.districtId),
        address: orNull(v.address),
        addressBN: orNull(v.addressBN),
      };
      const saved = editing
        ? await api<Patient>(`admin/patient/${patient.id}`, {
            method: "PATCH",
            body: { ...base, isActive: v.isActive },
          })
        : await api<Patient>("admin/patient", {
            method: "POST",
            body: { ...base, doctorIds: v.doctors.map((d) => d.id) },
          });
      try {
        await saveImage(`admin/patient/${saved.id}/photo`, photo);
      } catch (error) {
        // The patient is saved: the picture can be added from the edit page.
        toast.error(`Saved, but the picture was not: ${errorMessage(error)}`);
      }
      return saved;
    },
    onSuccess: (saved) => {
      qc.invalidateQueries({ queryKey: ["patients"] });
      qc.invalidateQueries({ queryKey: ["patient", saved.id] });
      qc.invalidateQueries({ queryKey: ["doctor-patients"] });
      toast.success(editing ? "Patient updated" : "Patient created");
      router.push(
        initialDoctor
          ? `/admin/doctors/${initialDoctor.id}`
          : `/admin/patients/${saved.id}`,
      );
    },
  });

  const onSubmit = handleSubmit((v) => {
    if (!editing && v.doctors.length === 0) {
      setError("doctors", { message: "Select at least one doctor" });
      return;
    }
    save.mutate(v);
  });

  return (
    <>
      <PageHeader
        title={editing ? "Edit patient" : "Add patient"}
        back={
          initialDoctor
            ? {
                href: `/admin/doctors/${initialDoctor.id}`,
                label: initialDoctor.label,
              }
            : {
                href: editing
                  ? `/admin/patients/${patient.id}`
                  : "/admin/patients",
                label: editing ? "Patient" : "Patients",
              }
        }
      />
      <Card>
        <CardBody>
          <form onSubmit={onSubmit} className="flex max-w-3xl flex-col gap-4">
            <BilingualRow
              en={
                <Field label="Name" required error={errors.name?.message}>
                  <Input {...register("name")} invalid={!!errors.name} />
                </Field>
              }
              bn={
                <Field label="Name (Bangla)">
                  <Input {...register("nameBN")} />
                </Field>
              }
            />
            <ImageField
              label="Profile picture (optional)"
              currentUrl={patient?.profilePicUrl}
              value={photo}
              onChange={setPhoto}
            />
            <Field label="Mobile" required error={errors.mobile?.message}>
              <Input
                {...register("mobile")}
                inputMode="tel"
                placeholder="01XXXXXXXXX"
                invalid={!!errors.mobile}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Division"
                required
                error={errors.divisionId?.message}
              >
                <Select
                  {...register("divisionId", {
                    onChange: () => setValue("districtId", ""),
                  })}
                  invalid={!!errors.divisionId}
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
                  {...register("districtId")}
                  disabled={!divisionId}
                  invalid={!!errors.districtId}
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
                <Field label="Address">
                  <Textarea {...register("address")} />
                </Field>
              }
              bn={
                <Field label="Address (Bangla)">
                  <Textarea {...register("addressBN")} />
                </Field>
              }
            />
            {!editing && (
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-zinc-700">
                  Doctors<span className="ml-0.5 text-red-600">*</span>
                </span>
                <Controller
                  control={control}
                  name="doctors"
                  render={({ field }) => (
                    <AsyncMultiSelect
                      cacheKey="patient-form-doctors"
                      fetchOptions={fetchDoctorOptions}
                      placeholder="Select doctors"
                      value={field.value}
                      invalid={!!errors.doctors}
                      onChange={field.onChange}
                    />
                  )}
                />
                {errors.doctors && (
                  <span role="alert" className="text-xs text-red-600">
                    {errors.doctors.message ?? "Select at least one doctor"}
                  </span>
                )}
              </div>
            )}
            {editing && (
              <label className="flex items-center gap-2 text-sm text-zinc-700">
                <input
                  type="checkbox"
                  {...register("isActive")}
                  className="size-4 accent-teal-600"
                />
                Active
              </label>
            )}
            <FormError error={save.error} />
            <div className="flex gap-2">
              <Button type="submit" loading={save.isPending}>
                {editing ? "Save changes" : "Create patient"}
              </Button>
              <Button
                variant="secondary"
                disabled={save.isPending}
                onClick={() => router.back()}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </>
  );
}

/** Loads the doctor from ?doctorId so the choice shows the name. */
function CreateForDoctor({ doctorId }: { doctorId: number }) {
  const { data, error, refetch } = useQuery({
    queryKey: ["doctor", doctorId],
    queryFn: () => api<Doctor>(`admin/doctor/${doctorId}`),
  });
  if (error)
    return <ErrorState message={errorMessage(error)} onRetry={refetch} />;
  if (!data) return <Spinner />;
  return (
    <FormBody
      initialDoctor={{ id: data.id, label: bilingual(data.name, data.nameBN) }}
    />
  );
}

export function PatientForm({ id }: { id?: number }) {
  const raw = Number(useSearchParams().get("doctorId"));
  const doctorId = Number.isInteger(raw) && raw > 0 ? raw : null;
  const { data, error, refetch } = useQuery({
    queryKey: ["patient", id],
    queryFn: () => api<Patient>(`admin/patient/${id}`),
    enabled: id !== undefined,
  });

  if (id === undefined)
    return doctorId ? <CreateForDoctor doctorId={doctorId} /> : <FormBody />;
  if (error)
    return <ErrorState message={errorMessage(error)} onRetry={refetch} />;
  if (!data) return <Spinner />;
  return <FormBody key={data.updatedAt} patient={data} />;
}
