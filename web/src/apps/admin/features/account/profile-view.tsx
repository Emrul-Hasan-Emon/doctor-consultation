"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { KeyRound, UserRound } from "lucide-react";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { DescriptionList } from "@/shared/ui/description-list";
import { ErrorState } from "@/shared/ui/empty-state";
import { Field } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import { PageHeader } from "@/shared/ui/page-header";
import { PanelCard } from "@/shared/ui/panel-card";
import { Spinner } from "@/shared/ui/spinner";
import { FormError } from "@/shared/forms/form-error";
import { api, errorMessage } from "@/apps/admin/lib/api";
import type { AdminMe } from "@/apps/admin/lib/types";
import { strongPassword } from "@/apps/admin/features/doctors/reset-password-modal";

const schema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: strongPassword,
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

/** Your own account: who you are, and a way to change your password. */
export function ProfileView() {
  const router = useRouter();
  const {
    data: me,
    error,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["me"],
    queryFn: () => api<AdminMe>("auth/admin/me"),
  });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: "", newPassword: "", confirm: "" },
  });

  const change = useMutation({
    mutationFn: (v: Values) =>
      api<void>("auth/admin/change-password", {
        method: "POST",
        body: {
          currentPassword: v.currentPassword,
          newPassword: v.newPassword,
        },
      }),
    onSuccess: async () => {
      // Every session ended on the server, this one too: clear the cookies.
      await fetch("/admin/api/auth/logout", { method: "POST" }).catch(
        () => undefined,
      );
      router.replace("/admin/login?changed=1");
    },
  });

  if (isLoading) return <Spinner />;
  if (error || !me)
    return (
      <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
    );

  return (
    <>
      <PageHeader title="My account" description="Your sign-in details" />
      <div className="grid gap-6 lg:grid-cols-2">
        <PanelCard icon={UserRound} title="Details">
          <DescriptionList
            items={[
              { label: "Name", value: me.name },
              { label: "Mobile", value: me.mobile },
              { label: "Email", value: me.email ?? "None" },
              {
                label: "Role",
                value: (
                  <Badge tone={me.role === "SUPER_ADMIN" ? "violet" : "blue"}>
                    {me.role === "SUPER_ADMIN" ? "Super admin" : "Admin"}
                  </Badge>
                ),
              },
            ]}
          />
        </PanelCard>
        <PanelCard
          icon={KeyRound}
          title="Change password"
          description="You are signed out everywhere afterwards and sign in again."
        >
          <form
            onSubmit={handleSubmit((v) => change.mutate(v))}
            className="flex flex-col gap-4"
            noValidate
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
              error={errors.newPassword?.message}
              hint="At least 10 characters with a letter and a digit."
            >
              <Input
                type="password"
                autoComplete="new-password"
                invalid={!!errors.newPassword}
                {...register("newPassword")}
              />
            </Field>
            <Field
              label="Repeat the new password"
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
      </div>
    </>
  );
}
