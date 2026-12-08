"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LockKeyhole } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import { PanelCard } from "@/shared/ui/panel-card";
import { useToast } from "@/shared/ui/toast";
import { FormError } from "@/shared/forms/form-error";
import { api } from "@/apps/doctor/lib/api";

const schema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z
      .string()
      .min(8, "Use at least 8 characters")
      .max(128, "Use at most 128 characters"),
    confirm: z.string(),
  })
  .refine((v) => v.newPassword === v.confirm, {
    path: ["confirm"],
    message: "The two passwords do not match",
  })
  .refine((v) => v.newPassword !== v.currentPassword, {
    path: ["newPassword"],
    message: "Choose a password different from the current one",
  });

type Values = z.infer<typeof schema>;

/** The doctor changes their own password. Every sign in ends afterwards. */
export function ChangePassword() {
  const router = useRouter();
  const toast = useToast();
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const change = useMutation({
    mutationFn: (v: Values) =>
      api<void>("doctor/doctor/password", {
        method: "POST",
        body: {
          currentPassword: v.currentPassword,
          newPassword: v.newPassword,
        },
      }),
    onSuccess: async () => {
      toast.success("Password changed. Sign in with the new one.");
      // The server ended every session, this one too.
      await fetch("/doctor/api/auth/logout", { method: "POST" });
      router.replace("/doctor/login");
      queryClient.clear();
    },
  });

  return (
    <PanelCard
      icon={LockKeyhole}
      title="Password"
      description="Change the password you sign in with. You will sign in again afterwards, on every device."
      bodyClassName="p-5"
    >
      <form
        noValidate
        onSubmit={handleSubmit((v) => change.mutate(v))}
        className="grid max-w-xl gap-4"
      >
        <Field
          label="Current password"
          required
          error={errors.currentPassword?.message}
        >
          <Input
            type="password"
            autoComplete="current-password"
            invalid={!!errors.currentPassword}
            {...register("currentPassword")}
          />
        </Field>
        <Field
          label="New password"
          required
          hint="At least 8 characters"
          error={errors.newPassword?.message}
        >
          <Input
            type="password"
            autoComplete="new-password"
            invalid={!!errors.newPassword}
            {...register("newPassword")}
          />
        </Field>
        <Field
          label="New password again"
          required
          error={errors.confirm?.message}
        >
          <Input
            type="password"
            autoComplete="new-password"
            invalid={!!errors.confirm}
            {...register("confirm")}
          />
        </Field>
        <FormError error={change.error} />
        <div>
          <Button type="submit" loading={change.isPending}>
            Change password
          </Button>
        </div>
      </form>
    </PanelCard>
  );
}
