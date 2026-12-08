"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FormSection, StickyActions } from "@/shared/forms/form-section";
import { UserCog } from "lucide-react";
import { Field } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import { Button } from "@/shared/ui/button";
import { PageHeader } from "@/shared/ui/page-header";
import { Spinner } from "@/shared/ui/spinner";
import { ErrorState } from "@/shared/ui/empty-state";
import { useToast } from "@/shared/ui/toast";
import { AsyncSelect, type Option } from "@/shared/forms/async-select";
import { BilingualRow } from "@/shared/forms/bilingual-fields";
import { FormError } from "@/shared/forms/form-error";
import {
  extrasBody,
  initialExtras,
  missingNid,
  saveExtras,
  StaffExtrasFields,
  type StaffDocument,
} from "@/shared/staff/staff-extras";
import { useAdminGeo } from "@/apps/admin/components/geo-fields";
import { api, errorMessage } from "@/apps/admin/lib/api";
import { bilingual } from "@/shared/lib/format";
import type { Doctor, DoctorStaff } from "@/apps/admin/lib/types";
import { ResetPasswordModal } from "@/apps/admin/features/doctors/reset-password-modal";
import { fetchDoctorOptions } from "./doctor-options";

const baseShape = {
  doctor: z.custom<Option | null>(),
  name: z.string().trim().min(1, "Name is required"),
  nameBN: z.string(),
  mobile: z.string().trim().min(1, "Mobile is required"),
  email: z
    .string()
    .trim()
    .refine((v) => v === "" || z.email().safeParse(v).success, "Invalid email"),
  password: z.string(),
  isActive: z.boolean(),
};
const createSchema = z
  .object(baseShape)
  .refine((v) => v.doctor !== null && v.doctor !== undefined, {
    path: ["doctor"],
    message: "Doctor is required",
  })
  .refine((v) => v.password.length >= 8, {
    path: ["password"],
    message: "Password must be at least 8 characters",
  });
const editSchema = z.object(baseShape);
type Values = z.infer<typeof editSchema>;

const text = (v: string) => v.trim() || null;

/** A create body leaves out what was not filled in. */
const stripNulls = (o: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null));

function StaffForm({
  staff,
  initialDoctor,
}: {
  staff?: DoctorStaff;
  initialDoctor?: Option | null;
}) {
  const edit = !!staff;
  const router = useRouter();
  const toast = useToast();
  const qc = useQueryClient();
  const [resetOpen, setResetOpen] = useState(false);
  const [extras, setExtras] = useState(() => initialExtras(staff));
  const [documentError, setDocumentError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(edit ? editSchema : createSchema),
    defaultValues: {
      doctor: staff
        ? {
            id: staff.doctor.id,
            label: bilingual(staff.doctor.name, staff.doctor.nameBN),
          }
        : (initialDoctor ?? null),
      name: staff?.name ?? "",
      nameBN: staff?.nameBN ?? "",
      mobile: staff?.mobile ?? "",
      email: staff?.email ?? "",
      password: "",
      isActive: staff?.isActive ?? true,
    },
  });

  const removeDocument = async (doc: StaffDocument) => {
    if (!staff) return;
    try {
      await api(`admin/doctor-staff/${staff.id}/media/${doc.id}`, {
        method: "DELETE",
      });
      await qc.invalidateQueries({ queryKey: ["staff-item", staff.id] });
      toast.success("Document removed");
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const mutation = useMutation({
    mutationFn: async (v: Values) => {
      const saved = staff
        ? await api<DoctorStaff>(`admin/doctor-staff/${staff.id}`, {
            method: "PATCH",
            body: {
              name: v.name.trim(),
              nameBN: text(v.nameBN),
              mobile: v.mobile.trim(),
              email: text(v.email),
              isActive: v.isActive,
              ...extrasBody(extras),
            },
          })
        : await api<DoctorStaff>("admin/doctor-staff", {
            method: "POST",
            body: {
              doctorId: v.doctor?.id,
              name: v.name.trim(),
              nameBN: text(v.nameBN) ?? undefined,
              mobile: v.mobile.trim(),
              email: text(v.email) ?? undefined,
              password: v.password,
              ...stripNulls(extrasBody(extras)),
            },
          });
      try {
        await saveExtras(api, "admin/doctor-staff", saved.id, extras);
      } catch (error) {
        // The staff member exists: finish the files from the edit page.
        toast.error(`Saved, but ${errorMessage(error)}`);
        await qc.invalidateQueries({ queryKey: ["staff"] });
        router.push(`/admin/staff/${saved.id}/edit`);
        return null;
      }
      return saved;
    },
    onSuccess: async (saved) => {
      if (!saved) return;
      await qc.invalidateQueries({ queryKey: ["staff"] });
      await qc.invalidateQueries({ queryKey: ["doctor-staff"] });
      await qc.invalidateQueries({ queryKey: ["doctors"] });
      await qc.invalidateQueries({ queryKey: ["doctor", saved.doctorId] });
      await qc.invalidateQueries({ queryKey: ["staff-item", saved.id] });
      toast.success(edit ? "Staff updated" : "Staff created");
      router.push(edit ? "/admin/staff" : `/admin/doctors/${saved.doctorId}`);
    },
  });

  return (
    <>
      <form
        onSubmit={handleSubmit((v) => {
          const problem = missingNid(extras, staff);
          setDocumentError(problem);
          if (problem) return;
          mutation.mutate(v);
        })}
        noValidate
      >
        <FormSection
          title="Staff details"
          description="Who they work for and how they sign in."
          icon={UserCog}
        >
          <div className="flex flex-col gap-4">
            <Field label="Doctor" required error={errors.doctor?.message}>
              {edit ? (
                <p className="flex h-10 items-center text-sm text-zinc-800">
                  {bilingual(staff.doctor.name, staff.doctor.nameBN)}
                </p>
              ) : (
                <Controller
                  control={control}
                  name="doctor"
                  render={({ field }) => (
                    <AsyncSelect
                      cacheKey="doctor-options"
                      fetchOptions={fetchDoctorOptions}
                      placeholder="Select doctor"
                      value={field.value ?? null}
                      onChange={field.onChange}
                      invalid={!!errors.doctor}
                    />
                  )}
                />
              )}
            </Field>
            <BilingualRow
              en={
                <Field label="Name" required error={errors.name?.message}>
                  <Input invalid={!!errors.name} {...register("name")} />
                </Field>
              }
              bn={
                <Field label="Name (Bangla)">
                  <Input lang="bn" {...register("nameBN")} />
                </Field>
              }
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Mobile" required error={errors.mobile?.message}>
                <Input
                  type="tel"
                  placeholder="01XXXXXXXXX"
                  invalid={!!errors.mobile}
                  {...register("mobile")}
                />
              </Field>
              <Field label="Email" error={errors.email?.message}>
                <Input
                  type="email"
                  invalid={!!errors.email}
                  {...register("email")}
                />
              </Field>
              {!edit && (
                <Field
                  label="Password"
                  required
                  error={errors.password?.message}
                  hint="At least 8 characters"
                >
                  <Input
                    type="password"
                    autoComplete="new-password"
                    invalid={!!errors.password}
                    {...register("password")}
                  />
                </Field>
              )}
            </div>
            {edit && (
              <label className="flex items-center gap-2 text-sm text-zinc-700">
                <input
                  type="checkbox"
                  className="size-4 accent-teal-600"
                  {...register("isActive")}
                />
                Active
              </label>
            )}
          </div>
        </FormSection>
        <div className="mt-6 flex flex-col gap-6">
          <StaffExtrasFields
            value={extras}
            onChange={setExtras}
            source={staff}
            useOptions={useAdminGeo}
            documentError={documentError}
            onRemoveDocument={staff ? removeDocument : undefined}
          />
          <FormError error={mutation.error} />
          <StickyActions>
            {edit && (
              <Button variant="secondary" onClick={() => setResetOpen(true)}>
                Reset password
              </Button>
            )}
            <Link href="/admin/staff">
              <Button variant="secondary">Cancel</Button>
            </Link>
            <Button type="submit" loading={mutation.isPending}>
              {edit ? "Save changes" : "Create staff"}
            </Button>
          </StickyActions>
        </div>
      </form>
      {staff && (
        <ResetPasswordModal
          open={resetOpen}
          onClose={() => setResetOpen(false)}
          path={`admin/doctor-staff/${staff.id}/reset-password`}
          subject={staff.name}
        />
      )}
    </>
  );
}

/** Loads the doctor from ?doctorId so the select shows its name. */
function CreateWithDoctor({ doctorId }: { doctorId: number }) {
  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["doctor", doctorId],
    queryFn: () => api<Doctor>(`admin/doctor/${doctorId}`),
  });
  if (isLoading) return <Spinner />;
  if (error)
    return (
      <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
    );
  return (
    <StaffForm
      initialDoctor={
        data ? { id: data.id, label: bilingual(data.name, data.nameBN) } : null
      }
    />
  );
}

export function StaffCreateView() {
  const raw = Number(useSearchParams().get("doctorId"));
  const doctorId = Number.isInteger(raw) && raw > 0 ? raw : null;
  return (
    <>
      <PageHeader
        title="Add staff"
        back={{ href: "/admin/staff", label: "Doctor staff" }}
      />
      {doctorId ? <CreateWithDoctor doctorId={doctorId} /> : <StaffForm />}
    </>
  );
}

export function StaffEditView({ id }: { id: number }) {
  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["staff-item", id],
    queryFn: () => api<DoctorStaff>(`admin/doctor-staff/${id}`),
  });
  return (
    <>
      <PageHeader
        title="Edit staff"
        description={data ? bilingual(data.name, data.nameBN) : undefined}
        back={{ href: "/admin/staff", label: "Doctor staff" }}
      />
      {isLoading && <Spinner />}
      {error && (
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      )}
      {data && <StaffForm staff={data} />}
    </>
  );
}
