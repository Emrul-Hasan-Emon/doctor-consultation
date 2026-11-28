"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { Input, Textarea } from "@/shared/ui/input";
import { useToast } from "@/shared/ui/toast";
import { BilingualRow } from "@/shared/forms/bilingual-fields";
import { FormError } from "@/shared/forms/form-error";
import { api } from "@/apps/admin/lib/api";
import type { Degree } from "@/apps/admin/lib/types";
import { slugify } from "@/apps/admin/features/specialities/slug";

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
  isActive: z.boolean(),
});
type Values = z.infer<typeof schema>;

const orNull = (v: string) => (v.trim() === "" ? null : v.trim());

export function DegreeForm({
  degree,
  onDone,
}: {
  degree: Degree | null;
  onDone: () => void;
}) {
  const qc = useQueryClient();
  const toast = useToast();
  // On create the slug follows the English name until the user edits it.
  const [slugTouched, setSlugTouched] = useState(!!degree);
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: degree?.name ?? "",
      nameBN: degree?.nameBN ?? "",
      title: degree?.title ?? "",
      titleBN: degree?.titleBN ?? "",
      description: degree?.description ?? "",
      descriptionBN: degree?.descriptionBN ?? "",
      value: degree?.value ?? "",
      icon: degree?.icon ?? "",
      isActive: degree?.isActive ?? true,
    },
  });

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
        isActive: v.isActive,
      };
      return degree
        ? api<Degree>(`admin/degree/${degree.id}`, {
            method: "PATCH",
            body,
          })
        : api<Degree>("admin/degree", { method: "POST", body });
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["degrees"] });
      toast.success(degree ? "Degree updated" : "Degree created");
      onDone();
    },
  });

  const [confirming, setConfirming] = useState(false);
  const remove = useMutation({
    mutationFn: () => api(`admin/degree/${degree?.id}`, { method: "DELETE" }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["degrees"] });
      toast.success("Degree deleted");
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
        hint="Unique slug: lowercase letters, digits and hyphens, e.g. mbbs."
        error={errors.value?.message}
      >
        <Input {...valueField} invalid={!!errors.value} />
      </Field>
      <Field label="Icon" hint="Icon name or image URL.">
        <Input {...register("icon")} />
      </Field>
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
        {degree && (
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
          {degree ? "Save changes" : "Create degree"}
        </Button>
      </div>
    </form>
  );
}
