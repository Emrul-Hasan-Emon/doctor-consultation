"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { Input, Select } from "@/shared/ui/input";
import { Modal } from "@/shared/ui/modal";
import { useToast } from "@/shared/ui/toast";
import { FormError } from "@/shared/forms/form-error";
import { api } from "@/apps/admin/lib/api";
import type { AdminUser } from "@/apps/admin/lib/types";
import { strongPassword } from "@/apps/admin/features/doctors/reset-password-modal";

const base = {
  firstName: z.string().trim().min(1, "Enter a first name").max(100),
  lastName: z.string().trim().max(100),
  mobile: z.string().trim().min(11, "Enter a mobile number"),
  email: z
    .string()
    .trim()
    .refine((v) => !v || z.email().safeParse(v).success, "Not a valid email"),
  role: z.enum(["ADMIN", "SUPER_ADMIN"]),
};
const createSchema = z.object({ ...base, password: strongPassword });
const editSchema = z.object({ ...base, password: z.string() });
type Values = z.infer<typeof createSchema>;

const EMPTY: Values = {
  firstName: "",
  lastName: "",
  mobile: "",
  email: "",
  role: "ADMIN",
  password: "",
};

/** Adds an admin, or edits one when `admin` is a row. Closed when null. */
export function AdminUserModal({
  admin,
  isSelf,
  onClose,
  onSaved,
}: {
  admin: AdminUser | "new" | null;
  /** Your own row: the role cannot be lowered here. */
  isSelf: boolean;
  onClose: () => void;
  onSaved: () => unknown;
}) {
  const toast = useToast();
  const creating = admin === "new";
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(creating ? createSchema : editSchema),
    defaultValues: EMPTY,
  });
  useEffect(() => {
    if (admin === null) return;
    reset(
      admin === "new"
        ? EMPTY
        : {
            firstName: admin.firstName,
            lastName: admin.lastName ?? "",
            mobile: admin.mobile,
            email: admin.email ?? "",
            role: admin.role,
            password: "",
          },
    );
  }, [admin, reset]);

  const save = useMutation({
    mutationFn: ({ password, ...v }: Values) => {
      const body = {
        ...v,
        lastName: v.lastName || null,
        email: v.email || null,
      };
      return creating
        ? api<AdminUser>("admin/admin-user", {
            method: "POST",
            body: { ...body, password },
          })
        : api<AdminUser>(`admin/admin-user/${(admin as AdminUser).id}`, {
            method: "PATCH",
            body,
          });
    },
    onSuccess: async () => {
      toast.success(creating ? "Admin added" : "Admin saved");
      await onSaved();
      onClose();
    },
  });

  return (
    <Modal
      open={admin !== null}
      title={creating ? "Add admin" : "Edit admin"}
      onClose={onClose}
    >
      <form
        onSubmit={handleSubmit((v) => save.mutate(v))}
        className="flex flex-col gap-4"
        noValidate
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name" required error={errors.firstName?.message}>
            <Input invalid={!!errors.firstName} {...register("firstName")} />
          </Field>
          <Field label="Last name" error={errors.lastName?.message}>
            <Input {...register("lastName")} />
          </Field>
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
        </div>
        <Field
          label="Role"
          required
          hint={
            isSelf
              ? "You cannot lower your own role."
              : "A super admin can also manage admins. An admin runs the portal but cannot."
          }
        >
          <Select disabled={isSelf} {...register("role")}>
            <option value="ADMIN">Admin</option>
            <option value="SUPER_ADMIN">Super admin</option>
          </Select>
        </Field>
        {creating && (
          <Field
            label="Password"
            required
            error={errors.password?.message}
            hint="At least 10 characters with a letter and a digit. Share it safely; they can change it under My account."
          >
            <Input
              type="password"
              autoComplete="new-password"
              invalid={!!errors.password}
              {...register("password")}
            />
          </Field>
        )}
        <FormError error={save.error} />
        <div className="flex justify-end gap-2">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={save.isPending}
          >
            Cancel
          </Button>
          <Button type="submit" loading={save.isPending}>
            {creating ? "Add admin" : "Save"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
