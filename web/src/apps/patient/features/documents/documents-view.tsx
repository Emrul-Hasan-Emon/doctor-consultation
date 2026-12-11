"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { FileText, ImageIcon, Pencil, Trash2, Upload } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { EmptyState, ErrorState } from "@/shared/ui/empty-state";
import { Modal } from "@/shared/ui/modal";
import { PageHeader } from "@/shared/ui/page-header";
import { Spinner } from "@/shared/ui/spinner";
import { useToast } from "@/shared/ui/toast";
import { bilingual, formatDate, formatDateTime } from "@/shared/lib/format";
import {
  documentProblem,
  type MedicalDocument,
} from "@/shared/documents/documents-panel";
import { api, errorMessage } from "@/apps/patient/lib/api";
import type { BagItem } from "@/apps/patient/lib/types";
import { T, useT } from "@/shared/i18n/translate";
import { EditDocumentModal } from "@/apps/patient/features/documents/edit-document-modal";

const MB = 1024 * 1024;
const size = (bytes: number) =>
  bytes >= MB
    ? `${(bytes / MB).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/** A file the patient keeps in their bag: add, open, remove. */
export function DocumentsView() {
  const t = useT();
  const toast = useToast();
  const queryClient = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const [removing, setRemoving] = useState<MedicalDocument | null>(null);
  const [editing, setEditing] = useState<MedicalDocument | null>(null);

  const list = useInfiniteQuery({
    queryKey: ["bag"],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      api<{ items: BagItem[]; nextCursor: string | null }>(
        "patient/document/bag",
        { query: { cursor: pageParam, limit: 20 } },
      ),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
  const refresh = () =>
    Promise.all(
      ["bag", "documents"].map((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    );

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
    onSuccess: async () => {
      toast.success(t("Document added"));
      await refresh();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const remove = useMutation({
    mutationFn: (id: number) =>
      api(`patient/document/${id}`, { method: "DELETE" }),
    onSuccess: async () => {
      toast.success(t("Document removed"));
      setRemoving(null);
      await refresh();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const pick = (file: File | undefined) => {
    if (input.current) input.current.value = "";
    if (!file) return;
    const problem = documentProblem(file);
    if (problem) toast.error(problem);
    else add.mutate(file);
  };

  const items = list.data?.pages.flatMap((p) => p.items) ?? [];
  return (
    <>
      <PageHeader
        title="My documents"
        description="Reports, scans and prescriptions in one place. Share them with a booking from its page."
        actions={
          <>
            <input
              ref={input}
              type="file"
              hidden
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) => pick(e.target.files?.[0])}
            />
            <Button
              loading={add.isPending}
              onClick={() => input.current?.click()}
            >
              <Upload className="size-4" aria-hidden />
              Add document
            </Button>
          </>
        }
      />
      {list.isLoading && <Spinner />}
      {list.error && !list.data && (
        <ErrorState
          message={errorMessage(list.error)}
          onRetry={() => list.refetch()}
        />
      )}
      {list.data && items.length === 0 && (
        <Card>
          <EmptyState
            title="Nothing here yet"
            description="Images up to 2 MB and PDF files up to 10 MB can be added."
          />
        </Card>
      )}
      {items.length > 0 && (
        <Card>
          <ul className="divide-y divide-zinc-100">
            {items.map((item) => {
              if (item.source === "PRESCRIPTION" && item.prescription) {
                const p = item.prescription;
                return (
                  <li key={`rx-${p.id}`}>
                    <Link
                      href={`/patient/prescriptions/${p.id}`}
                      className="flex items-center gap-3 px-5 py-3 hover:bg-zinc-50"
                    >
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-600/10 text-teal-700">
                        <FileText className="size-5" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1 text-sm">
                        <p className="font-semibold text-zinc-900">
                          <T>Prescription</T>
                          {p.sequence > 1 ? ` ${p.sequence}` : ""}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {bilingual(p.doctorName, p.doctorNameBN)},{" "}
                          {formatDate(p.appointmentDate)}
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              }
              const d = item.document;
              if (!d) return null;
              const Icon = d.kind === "PDF" ? FileText : ImageIcon;
              return (
                <li
                  key={`doc-${d.id}`}
                  className="flex items-center gap-3 px-5 py-3"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-zinc-100 text-zinc-600">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1 text-sm">
                    <a
                      href={d.url}
                      target="_blank"
                      rel="noreferrer"
                      className="block truncate font-semibold text-teal-700 hover:underline"
                    >
                      {d.title || (d.kind === "PDF" ? "PDF file" : "Image")}
                    </a>
                    <p className="text-xs text-zinc-500">
                      {d.kind} · {size(d.sizeBytes)} ·{" "}
                      {formatDateTime(d.createdAt)}
                      {d.attachedTo.length > 0
                        ? ` · ${t("shared with")} ${[...new Set(d.attachedTo.map((x) => x.doctorName))].join(", ")}`
                        : ""}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={t("Edit document")}
                    onClick={() => setEditing(d)}
                  >
                    <Pencil className="size-4" aria-hidden />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={t("Remove document")}
                    onClick={() => setRemoving(d)}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </Button>
                </li>
              );
            })}
          </ul>
          {list.hasNextPage && (
            <div className="border-t border-zinc-100 p-3 text-center">
              <Button
                variant="secondary"
                loading={list.isFetchingNextPage}
                onClick={() => list.fetchNextPage()}
              >
                Show more
              </Button>
            </div>
          )}
        </Card>
      )}
      {editing && (
        <EditDocumentModal doc={editing} onClose={() => setEditing(null)} />
      )}
      {removing && (
        <Modal
          open
          title="Remove document"
          onClose={() => setRemoving(null)}
          size="sm"
        >
          <div className="space-y-4">
            <p className="text-sm text-zinc-600">
              {t(
                "{name} will be removed from your bag and from every booking it was shared with. This cannot be undone.",
                { name: removing.title || t("This file") },
              )}
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setRemoving(null)}>
                Keep it
              </Button>
              <Button
                variant="danger"
                loading={remove.isPending}
                onClick={() => remove.mutate(removing.id)}
              >
                Remove
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
