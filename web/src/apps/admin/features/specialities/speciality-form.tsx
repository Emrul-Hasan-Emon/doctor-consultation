"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { Input, Select, Textarea } from "@/shared/ui/input";
import { useToast } from "@/shared/ui/toast";
import { BilingualRow } from "@/shared/forms/bilingual-fields";
import { FormError } from "@/shared/forms/form-error";
import { api } from "@/apps/admin/lib/api";
import type { PrescriptionType, Speciality } from "@/apps/admin/lib/types";
import { slugify } from "./slug";

export const PRESCRIPTION_HELP: Record<PrescriptionType, string> = {
  GENERAL:
    "GENERAL: standard prescription with diagnosis, medicines and advice.",
  NUTRITIONIST:
    "NUTRITIONIST: diet-focused prescription (meal plans, nutrition advice).",
  OTHER: "OTHER: a custom layout for specialities that fit neither type.",
};

const schema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  nameBN: z.string(),
  title: z.string(),
  titleBN: z.string(),
  description: z.string(),
  descriptionBN: z.string(),
  value: z
    .string()
    .trim()
    .min(1, "Value is required")
    .regex(
      /^[a-z0-9]+(-[a-z0-9]+)*$/,
      "Use lowercase letters, digits and hyphens",
    ),
  icon: z.string(),
  prescriptionType: z.enum(["GENERAL", "NUTRITIONIST", "OTHER"]),
  isActive: z.boolean(),
});
type Values = z.infer<typeof schema>;

const orNull = (v: string) => (v.trim() === "" ? null : v.trim());

export function SpecialityForm({
  speciality,
  onDone,
}: {
  speciality: Speciality | null;
  onDone: () => void;
}) {
  const qc = useQueryClient();
  const toast = useToast();
  // On create the slug follows the English name until the user edits it.
  const [slugTouched, setSlugTouched] = useState(!!speciality);
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: speciality?.name ?? "",
      nameBN: speciality?.nameBN ?? "",
      title: speciality?.title ?? "",
      titleBN: speciality?.titleBN ?? "",
      description: speciality?.description ?? "",
      descriptionBN: speciality?.descriptionBN ?? "",
      value: speciality?.value ?? "",
      icon: speciality?.icon ?? "",
      prescriptionType: speciality?.prescriptionType ?? "GENERAL",
      isActive: speciality?.isActive ?? true,
    },
  });
  const type = useWatch({ control, name: "prescriptionType" });

  const save = useMutation({
    mutationFn: (v: Values) => {
      const body = {
        name: v.name.trim(),
        nameBN: orNull(v.nameBN),
        title: orNull(v.title),
        titleBN: orNull(v.titleBN),
        description: orNull(v.description),
        descriptionBN: orNull(v.descriptionBN),
        value: v.value.trim(),
        icon: orNull(v.icon),
        prescriptionType: v.prescriptionType,
        isActive: v.isActive,
      };
      return speciality
        ? api<Speciality>(`admin/speciality/${speciality.id}`, {
            method: "PATCH",
            body,
          })
        : api<Speciality>("admin/speciality", { method: "POST", body });
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["specialities"] });
      toast.success(speciality ? "Speciality updated" : "Speciality created");
      onDone();
    },
  });

  const [confirming, setConfirming] = useState(false);
  const remove = useMutation({
    mutationFn: () =>
      api(`admin/speciality/${speciality?.id}`, { method: "DELETE" }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["specialities"] });
      toast.success("Speciality deleted");
      onDone();
    },
    onError: () => setConfirming(false),
  });

  const valueField = register("value", {
    onChange: () => {
      setSlugTouched(true);
    },
  });

  return (
    <form
      onSubmit={handleSubmit((v) => save.mutate(v))}
      noValidate
      className="flex flex-col gap-4"
    >
      <BilingualRow
        en={
          <Field label="Name" required error={errors.name?.message}>
            <Input
              {...register("name", {
                onChange: (e: { target: { value: string } }) => {
                  if (!slugTouched)
                    setValue("value", slugify(e.target.value), {
                      shouldValidate: true,
                    });
                },
              })}
              invalid={!!errors.name}
            />
          </Field>
        }
        bn={
          <Field label="Name (Bangla)">
            <Input {...register("nameBN")} />
          </Field>
        }
      />
      <BilingualRow
        en={
          <Field label="Title">
            <Input {...register("title")} />
          </Field>
        }
        bn={
          <Field label="Title (Bangla)">
            <Input {...register("titleBN")} />
          </Field>
        }
      />
      <BilingualRow
        en={
          <Field label="Description">
            <Textarea {...register("description")} />
          </Field>
        }
        bn={
          <Field label="Description (Bangla)">
            <Textarea lang="bn" {...register("descriptionBN")} />
          </Field>
        }
      />
      <Field
        label="Value"
        required
        hint="Unique slug: lowercase letters, digits and hyphens, e.g. general-medicine."
        error={errors.value?.message}
      >
        <Input {...valueField} invalid={!!errors.value} />
      </Field>
      <Field label="Icon" hint="Icon name or image URL.">
        <Input {...register("icon")} />
      </Field>
      <Field label="Prescription type" required>
        <Select {...register("prescriptionType")}>
          <option value="GENERAL">General</option>
          <option value="NUTRITIONIST">Nutritionist</option>
          <option value="OTHER">Other</option>
        </Select>
      </Field>
      <p className="-mt-2 text-xs text-zinc-500">{PRESCRIPTION_HELP[type]}</p>
      <Controller
        control={control}
        name="isActive"
        render={({ field }) => (
          <label className="flex items-center gap-2 text-sm text-zinc-700">
            <input
              type="checkbox"
              checked={field.value}
              onChange={(e) => field.onChange(e.target.checked)}
              className="size-4 accent-teal-600"
            />
            Active (offered when editing doctors)
          </label>
        )}
      />
      <FormError error={save.error ?? remove.error} />
      <div className="flex justify-end gap-2">
        {speciality && (
          <Button
            variant="ghost"
            className="mr-auto text-red-700"
            loading={remove.isPending}
            onClick={() => (confirming ? remove.mutate() : setConfirming(true))}
          >
            {confirming ? "Click again to delete" : "Delete"}
          </Button>
        )}
        <Button variant="secondary" onClick={onDone} disabled={save.isPending}>
          Cancel
        </Button>
        <Button type="submit" loading={save.isPending}>
          {speciality ? "Save changes" : "Create speciality"}
        </Button>
      </div>
    </form>
  );
}
