"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { Input, Textarea } from "@/shared/ui/input";
import { Modal } from "@/shared/ui/modal";
import { useToast } from "@/shared/ui/toast";
import { FormError } from "@/shared/forms/form-error";
import type { MedicalDocument } from "@/shared/documents/documents-panel";
import { api } from "@/apps/patient/lib/api";
import { useT } from "@/shared/i18n/translate";

/** Changes the title and note of a document in the bag. */
export function EditDocumentModal({
  doc,
  onClose,
}: {
  doc: MedicalDocument;
  onClose: () => void;
}) {
  const t = useT();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState(doc.title ?? "");
  const [description, setDescription] = useState(doc.description ?? "");

  const save = useMutation({
    mutationFn: () =>
      api(`patient/document/${doc.id}`, {
        method: "PATCH",
        body: { title: title.trim(), description: description.trim() },
      }),
    onSuccess: async () => {
      toast.success(t("Saved"));
      await Promise.all(
        ["bag", "documents"].map((k) =>
          queryClient.invalidateQueries({ queryKey: [k] }),
        ),
      );
      onClose();
    },
  });

  return (
    <Modal open title="Edit details" onClose={onClose} size="sm">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate();
        }}
      >
        <Field label="Title">
          <Input
            value={title}
            maxLength={255}
            onChange={(e) => setTitle(e.target.value)}
          />
        </Field>
        <Field label="Note">
          <Textarea
            value={description}
            rows={3}
            maxLength={1000}
            onChange={(e) => setDescription(e.target.value)}
          />
        </Field>
        <FormError error={save.error} />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={save.isPending}>
            Save
          </Button>
        </div>
      </form>
    </Modal>
  );
}
