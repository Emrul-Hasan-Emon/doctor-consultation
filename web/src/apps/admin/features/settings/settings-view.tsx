"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { ErrorState } from "@/shared/ui/empty-state";
import { Field } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import { PageHeader } from "@/shared/ui/page-header";
import { Spinner } from "@/shared/ui/spinner";
import { useToast } from "@/shared/ui/toast";
import { FormError } from "@/shared/forms/form-error";
import { api, errorMessage } from "@/apps/admin/lib/api";
import type { AdminMe, AdminSettings } from "@/apps/admin/lib/types";

const schema = z.object({
  clinicName: z.string().trim().min(1, "Enter a name").max(80),
  callRingSeconds: z
    .number("Enter the seconds")
    .int("Use whole seconds")
    .min(15, "At least 15 seconds")
    .max(120, "At most 120 seconds"),
});
type Values = z.infer<typeof schema>;

/** Settings of the whole clinic. Everyone can read them; super admins change them. */
export function SettingsView() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const me = useQuery({
    queryKey: ["me"],
    queryFn: () => api<AdminMe>("auth/admin/me"),
  });
  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["settings"],
    queryFn: () => api<AdminSettings>("admin/settings"),
  });
  const canEdit = me.data?.role === "SUPER_ADMIN";

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { clinicName: "", callRingSeconds: 45 },
  });
  useEffect(() => {
    if (data) reset(data);
  }, [data, reset]);

  const save = useMutation({
    mutationFn: (v: Values) =>
      api<AdminSettings>("admin/settings", { method: "PATCH", body: v }),
    onSuccess: async (saved) => {
      toast.success("Settings saved");
      queryClient.setQueryData(["settings"], saved);
      reset(saved);
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  if (isLoading) return <Spinner />;
  if (error || !data)
    return (
      <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
    );

  return (
    <>
      <PageHeader
        title="Settings"
        description={
          canEdit
            ? "Choices that apply to the whole clinic"
            : "Only a super admin can change these"
        }
      />
      <Card className="max-w-2xl">
        <form
          onSubmit={handleSubmit((v) => save.mutate(v))}
          className="flex flex-col gap-5 p-6"
          noValidate
        >
          <Field
            label="Clinic name"
            required
            error={errors.clinicName?.message}
            hint="Shown at the top of the admin portal."
          >
            <Input
              disabled={!canEdit}
              invalid={!!errors.clinicName}
              {...register("clinicName")}
            />
          </Field>
          <Field
            label="Ring time (seconds)"
            required
            error={errors.callRingSeconds?.message}
            hint="How long a call rings before it counts as missed. Applies to new calls."
          >
            <Input
              type="number"
              min={15}
              max={120}
              disabled={!canEdit}
              invalid={!!errors.callRingSeconds}
              {...register("callRingSeconds", { valueAsNumber: true })}
            />
          </Field>
          <FormError error={save.error} />
          {canEdit && (
            <div>
              <Button
                type="submit"
                loading={save.isPending}
                disabled={!isDirty}
              >
                Save settings
              </Button>
            </div>
          )}
        </form>
      </Card>
    </>
  );
}
