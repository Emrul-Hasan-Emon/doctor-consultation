"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Modal } from "@/shared/ui/modal";
import { Field } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";
import { Button } from "@/shared/ui/button";
import { useToast } from "@/shared/ui/toast";
import { FormError } from "@/shared/forms/form-error";
import { api } from "@/apps/admin/lib/api";

const schema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters"),
});
type Values = z.infer<typeof schema>;

/** The rule for admin passwords: 10 or more, with a letter and a digit. */
export const strongPassword = z
  .string()
  .min(10, "Use at least 10 characters")
  .regex(/[A-Za-z]/, "Include a letter")
  .regex(/\d/, "Include a digit");
const strongSchema = z.object({ password: strongPassword });

/** `path` is the reset endpoint, e.g. `admin/doctor/12/reset-password`. */
export function ResetPasswordModal({
  open,
  onClose,
  path,
  subject,
  strong,
}: {
  open: boolean;
  onClose: () => void;
  path: string;
  subject: string;
  /** Asks for the stricter admin password rule. */
  strong?: boolean;
}) {
  const toast = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(strong ? strongSchema : schema),
    defaultValues: { password: "" },
  });
  useEffect(() => {
    if (open) reset({ password: "" });
  }, [open, reset]);

  const mutation = useMutation({
    mutationFn: (v: Values) => api<void>(path, { method: "POST", body: v }),
    onSuccess: () => {
      toast.success("Password reset");
      onClose();
    },
  });

  return (
    <Modal
      open={open}
      title={`Reset password: ${subject}`}
      onClose={onClose}
      size="sm"
    >
      <form
        onSubmit={handleSubmit((v) => mutation.mutate(v))}
        className="flex flex-col gap-4"
        noValidate
      >
        <Field
          label="New password"
          required
          error={errors.password?.message}
          hint={
            strong
              ? "At least 10 characters with a letter and a digit. The user is signed out everywhere."
              : "The user will be signed out of existing sessions."
          }
        >
          <Input
            type="password"
            autoComplete="new-password"
            invalid={!!errors.password}
            {...register("password")}
          />
        </Field>
        <FormError error={mutation.error} />
        <div className="flex justify-end gap-2">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={mutation.isPending}
          >
            Cancel
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            Reset password
          </Button>
        </div>
      </form>
    </Modal>
  );
}
