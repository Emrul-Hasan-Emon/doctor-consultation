"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, FolderOpen, ImageIcon, Upload, X } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Modal } from "@/shared/ui/modal";
import { Spinner } from "@/shared/ui/spinner";
import { useToast } from "@/shared/ui/toast";
import {
  documentProblem,
  type MedicalDocument,
} from "@/shared/documents/documents-panel";
import { api, errorMessage } from "@/apps/patient/lib/api";
import { T, useT } from "@/shared/i18n/translate";

const nameOf = (d: MedicalDocument) =>
  d.title || (d.kind === "PDF" ? "PDF file" : "Image");

/** Documents to share with a booking: from the bag, or new ones kept in it. */
export function DocumentPicker({
  value,
  onChange,
}: {
  value: MedicalDocument[];
  onChange: (docs: MedicalDocument[]) => void;
}) {
  const t = useT();
  const toast = useToast();
  const queryClient = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const [choosing, setChoosing] = useState(false);
  const [picked, setPicked] = useState<MedicalDocument[]>([]);

  const bag = useQuery({
    queryKey: ["documents", "all"],
    queryFn: () =>
      api<{ items: MedicalDocument[] }>("patient/document", {
        query: { limit: 50 },
      }),
    enabled: choosing,
  });
  const chosenIds = new Set(value.map((d) => d.id));
  const free = (bag.data?.items ?? []).filter((d) => !chosenIds.has(d.id));

  const add = useMutation({
    mutationFn: (file: File) => {
      const body = new FormData();
      body.append("file", file);
      body.append("title", file.name.replace(/\.[^.]+$/, ""));
      return api<MedicalDocument>("patient/document", {
        method: "POST",
        body,
      });
    },
    onSuccess: async (doc) => {
      if (!chosenIds.has(doc.id)) onChange([...value, doc]);
      await Promise.all(
        ["bag", "documents"].map((k) =>
          queryClient.invalidateQueries({ queryKey: [k] }),
        ),
      );
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const upload = (file: File | undefined) => {
    if (input.current) input.current.value = "";
    if (!file) return;
    const problem = documentProblem(file);
    if (problem) toast.error(problem);
    else add.mutate(file);
  };

  return (
    <fieldset>
      <legend className="mb-1 text-sm font-semibold text-zinc-800">
        <T>Medical documents</T>
      </legend>
      <p className="mb-2 text-xs text-zinc-500">
        <T>
          Optional. Choose from your documents or upload a new one: it is saved
          for next time.
        </T>
      </p>
      {value.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-2">
          {value.map((d) => {
            const Icon = d.kind === "PDF" ? FileText : ImageIcon;
            return (
              <li
                key={d.id}
                className="flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white py-1 pl-3 pr-1 text-xs font-semibold text-zinc-700"
              >
                <Icon className="size-3.5 text-teal-700" aria-hidden />
                <span className="max-w-40 truncate">{t(nameOf(d))}</span>
                <button
                  type="button"
                  aria-label={t("Remove")}
                  className="cursor-pointer rounded-full p-1 hover:bg-zinc-100"
                  onClick={() => onChange(value.filter((x) => x.id !== d.id))}
                >
                  <X className="size-3" aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="flex flex-wrap gap-2">
        <input
          ref={input}
          type="file"
          hidden
          accept="image/jpeg,image/png,image/webp,application/pdf"
          onChange={(e) => upload(e.target.files?.[0])}
        />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => setChoosing(true)}
        >
          <FolderOpen className="size-4" aria-hidden />
          Choose from my documents
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          loading={add.isPending}
          onClick={() => input.current?.click()}
        >
          <Upload className="size-4" aria-hidden />
          Upload a new one
        </Button>
      </div>
      {choosing && (
        <Modal
          open
          title="Choose from my documents"
          onClose={() => {
            setChoosing(false);
            setPicked([]);
          }}
          size="sm"
        >
          <div className="space-y-4">
            {bag.isLoading ? (
              <Spinner />
            ) : free.length === 0 ? (
              <p className="text-sm text-zinc-600">
                <T>Everything in your bag is already shared. Add files on</T>{" "}
                <Link
                  href="/patient/documents"
                  className="font-semibold text-teal-700"
                >
                  <T>My documents</T>
                </Link>
                .
              </p>
            ) : (
              <ul className="max-h-72 space-y-1 overflow-auto">
                {free.map((d) => (
                  <li key={d.id}>
                    <label className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm hover:bg-zinc-50">
                      <input
                        type="checkbox"
                        checked={picked.some((x) => x.id === d.id)}
                        onChange={(e) =>
                          setPicked((p) =>
                            e.target.checked
                              ? [...p, d]
                              : p.filter((x) => x.id !== d.id),
                          )
                        }
                      />
                      <span className="truncate">{t(nameOf(d))}</span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex justify-end gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setChoosing(false);
                  setPicked([]);
                }}
              >
                Close
              </Button>
              <Button
                disabled={picked.length === 0}
                onClick={() => {
                  onChange([...value, ...picked]);
                  setChoosing(false);
                  setPicked([]);
                }}
              >
                Add
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </fieldset>
  );
}
