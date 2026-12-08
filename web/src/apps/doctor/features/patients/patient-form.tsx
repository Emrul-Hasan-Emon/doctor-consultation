"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/shared/ui/button";
import { MapPin, UserRound } from "lucide-react";
import { FormSection, StickyActions } from "@/shared/forms/form-section";
import { Field } from "@/shared/ui/field";
import { Input, Select, Textarea } from "@/shared/ui/input";
import { PageHeader } from "@/shared/ui/page-header";
import { useToast } from "@/shared/ui/toast";
import { BilingualRow } from "@/shared/forms/bilingual-fields";
import { FormError } from "@/shared/forms/form-error";
import {
  ImageField,
  NO_CHANGE,
  type ImageChange,
} from "@/shared/forms/image-field";
import type { Ref } from "@/shared/lib/types";
import { api, errorMessage, uploadImage } from "@/apps/doctor/lib/api";
import type { DoctorPatient } from "@/apps/doctor/lib/types";

const schema = z.object({
  name: z.string().trim().min(1, "Name is required").max(255),
  nameBN: z.string().trim().max(255),
  mobile: z.string().trim().min(1, "Mobile is required"),
  divisionId: z.string().min(1, "Division is required"),
  districtId: z.string().min(1, "District is required"),
  address: z.string().trim(),
  addressBN: z.string().trim(),
});
type Values = z.infer<typeof schema>;

export function PatientFormView() {
  const router = useRouter();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [photo, setPhoto] = useState<ImageChange>(NO_CHANGE);
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      nameBN: "",
      mobile: "",
      divisionId: "",
      districtId: "",
      address: "",
      addressBN: "",
    },
  });
  const divisionId = useWatch({ control, name: "divisionId" });

  const divisions = useQuery({
    queryKey: ["geo", "division"],
    queryFn: () => api<Ref[]>("doctor/geo/division/options"),
  });
  const districts = useQuery({
    queryKey: ["geo", "district", divisionId],
    queryFn: () =>
      api<Ref[]>("doctor/geo/district/options", { query: { divisionId } }),
    enabled: !!divisionId,
  });

  const save = useMutation({
    mutationFn: async (v: Values) => {
      const patient = await api<DoctorPatient>("doctor/patient", {
        method: "POST",
        body: {
          name: v.name,
          nameBN: v.nameBN || null,
          mobile: v.mobile,
          divisionId: Number(v.divisionId),
          districtId: Number(v.districtId),
          address: v.address || null,
          addressBN: v.addressBN || null,
        },
      });
      let pictureFailed: string | null = null;
      if (photo.file) {
        try {
          await uploadImage(`doctor/patient/${patient.id}/photo`, photo.file);
        } catch (error) {
          pictureFailed = errorMessage(error);
        }
      }
      return { patient, pictureFailed };
    },
    onSuccess: async ({ patient, pictureFailed }) => {
      if (pictureFailed) {
        toast.error(`Patient added, but the picture was not: ${pictureFailed}`);
      } else toast.success("Patient added");
      await Promise.all(
        ["patients", "summary", "async-select"].map((key) =>
          queryClient.invalidateQueries({ queryKey: [key] }),
        ),
      );
      router.push(`/doctor/patients/${patient.id}`);
    },
  });

  return (
    <>
      <PageHeader
        title="Add patient"
        description="They are linked to you. Only an administrator can change their details later."
        back={{ href: "/doctor/patients", label: "Patients" }}
      />
      <form
        noValidate
        className="flex flex-col gap-6"
        onSubmit={handleSubmit((v) => save.mutate(v))}
      >
        <FormSection
          title="Patient"
          description="Who they are and how to reach them."
          icon={UserRound}
        >
          <BilingualRow
            en={
              <Field label="Name" required error={errors.name?.message}>
                <Input {...register("name")} invalid={!!errors.name} />
              </Field>
            }
            bn={
              <Field label="Name (Bangla)" error={errors.nameBN?.message}>
                <Input {...register("nameBN")} />
              </Field>
            }
          />
          <div className="grid gap-4 md:grid-cols-2">
            <ImageField
              label="Profile picture (optional)"
              currentUrl={null}
              value={photo}
              onChange={setPhoto}
            />
            <Field label="Mobile" required error={errors.mobile?.message}>
              <Input
                {...register("mobile")}
                inputMode="tel"
                invalid={!!errors.mobile}
              />
            </Field>
          </div>
        </FormSection>
        <FormSection
          title="Location"
          description="Where they live."
          icon={MapPin}
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Division" required error={errors.divisionId?.message}>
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
            <Field label="District" required error={errors.districtId?.message}>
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
        </FormSection>
        <FormError error={divisions.error ?? districts.error} />
        <FormError error={save.error} />
        <StickyActions>
          <Button type="submit" loading={save.isPending}>
            Add patient
          </Button>
        </StickyActions>
      </form>
    </>
  );
}
