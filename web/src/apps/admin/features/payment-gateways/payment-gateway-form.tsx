"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FormError } from "@/shared/forms/form-error";
import {
  ImageField,
  NO_CHANGE,
  saveImage,
  type ImageChange,
} from "@/apps/admin/components/image-field";
import { Button } from "@/shared/ui/button";
import { Card, CardBody, CardHeader } from "@/shared/ui/card";
import { Field } from "@/shared/ui/field";
import { Input, Textarea } from "@/shared/ui/input";
import { ConfirmDialog } from "@/shared/ui/modal";
import { useToast } from "@/shared/ui/toast";
import { formatDateTime } from "@/shared/lib/format";
import { api, errorMessage } from "@/apps/admin/lib/api";
import type { PaymentGateway } from "@/apps/admin/lib/types";

const LIST = "/admin/payment-gateways";

export function PaymentGatewayForm({ gateway }: { gateway?: PaymentGateway }) {
  const router = useRouter();
  const qc = useQueryClient();
  const toast = useToast();
  const [name, setName] = useState(gateway?.name ?? "");
  const [description, setDescription] = useState(gateway?.description ?? "");
  const [isActive, setActive] = useState(gateway?.isActive ?? true);
  const [icon, setIcon] = useState<ImageChange>(NO_CHANGE);
  const [touched, setTouched] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const nameError = name.trim() ? undefined : "Name is required";

  const done = async (message: string) => {
    await qc.invalidateQueries({ queryKey: ["payment-gateways"] });
    await qc.invalidateQueries({ queryKey: ["payment-gateway"] });
    toast.success(message);
    router.push(LIST);
  };

  const save = useMutation({
    mutationFn: async () => {
      const body = {
        name: name.trim(),
        description: description.trim() || null,
        isActive,
      };
      const saved = gateway
        ? await api<PaymentGateway>(`admin/payment-gateway/${gateway.id}`, {
            method: "PATCH",
            body,
          })
        : await api<PaymentGateway>("admin/payment-gateway", {
            method: "POST",
            body,
          });
      try {
        await saveImage(`admin/payment-gateway/${saved.id}/icon`, icon);
      } catch (error) {
        // The gateway itself is saved: continue from its edit page.
        toast.error(`Saved, but the icon was not: ${errorMessage(error)}`);
        router.push(`${LIST}/${saved.id}/edit`);
        return false;
      }
      return true;
    },
    onSuccess: async (complete) => {
      if (complete) {
        await done(
          gateway ? "Payment gateway updated" : "Payment gateway created",
        );
      }
    },
  });

  const remove = useMutation({
    mutationFn: () =>
      api(`admin/payment-gateway/${gateway?.id}`, { method: "DELETE" }),
    onSuccess: () => done("Payment gateway deleted"),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!nameError) save.mutate();
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <Card>
        <CardHeader title="Payment gateway" />
        <CardBody className="flex flex-col gap-5">
          <ImageField
            label="Icon"
            currentUrl={gateway?.iconUrl}
            value={icon}
            onChange={setIcon}
          />
          <Field
            label="Name"
            required
            hint={
              gateway
                ? `Slug: ${gateway.slug} (made from the name when it was created)`
                : "The slug is made from the name automatically."
            }
            error={touched ? nameError : undefined}
          >
            <Input
              value={name}
              maxLength={255}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
          <Field label="Description">
            <Textarea
              rows={4}
              value={description}
              maxLength={5000}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
          <label className="flex items-center gap-2 text-sm text-zinc-700">
            <input
              type="checkbox"
              className="size-4 accent-teal-600"
              checked={isActive}
              onChange={(e) => setActive(e.target.checked)}
            />
            Active (patients can pay with it)
          </label>
          {gateway && (
            <p className="text-xs text-zinc-500">
              Created {formatDateTime(gateway.createdAt)}
              {gateway.creatorName && ` by ${gateway.creatorName}`}. Last
              updated {formatDateTime(gateway.updatedAt)}
              {gateway.updaterName && ` by ${gateway.updaterName}`}.
            </p>
          )}
        </CardBody>
      </Card>

      <FormError error={save.error} />
      <div className="flex flex-wrap justify-end gap-2">
        {gateway && (
          <Button
            variant="ghost"
            className="mr-auto text-red-700"
            onClick={() => {
              remove.reset();
              setConfirmDelete(true);
            }}
          >
            Delete gateway
          </Button>
        )}
        <Button
          variant="secondary"
          onClick={() => router.push(LIST)}
          disabled={save.isPending}
        >
          Cancel
        </Button>
        <Button type="submit" loading={save.isPending}>
          {gateway ? "Save changes" : "Create gateway"}
        </Button>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete payment gateway"
        danger
        confirmLabel="Delete"
        loading={remove.isPending}
        message={
          <>
            <p className="mb-3">
              Delete {gateway?.name}? This cannot be undone. To stop using it
              for a while, mark it inactive instead.
            </p>
            <FormError error={remove.error} />
          </>
        }
        onConfirm={() => remove.mutate()}
        onClose={() => setConfirmDelete(false)}
      />
    </form>
  );
}
