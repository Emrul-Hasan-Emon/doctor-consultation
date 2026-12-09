"use client";

import { useRef } from "react";
import { FileText, ImageIcon, Paperclip, Upload } from "lucide-react";
import { useInfiniteQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/shared/ui/button";
import { EmptyState, ErrorState } from "@/shared/ui/empty-state";
import { PanelCard } from "@/shared/ui/panel-card";
import { Spinner } from "@/shared/ui/spinner";
import { useToast } from "@/shared/ui/toast";
import { formatDateTime } from "@/shared/lib/format";
import { errorMessage, type Api } from "@/shared/lib/api";

const MB = 1024 * 1024;
const IMAGE_MAX = 2 * MB;
const PDF_MAX = 10 * MB;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export interface MedicalDocument {
  id: number;
  kind: "IMAGE" | "PDF";
  title: string | null;
  description: string | null;
  sizeBytes: number;
  url: string;
  /** The bookings it is shared with (a doctor sees only their own). */
  attachedTo: { appointmentId: number; doctorName: string }[];
  uploadedBy: { type: string | null; name: string | null };
  createdAt: string;
}

interface Page {
  items: MedicalDocument[];
  nextCursor: number | null;
}

const BY: Record<string, string> = {
  ADMIN: "Admin",
  DOCTOR: "Doctor",
  DOCTOR_STAFF: "Staff",
  PATIENT: "Patient",
};

const size = (bytes: number) =>
  bytes >= MB
    ? `${(bytes / MB).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/** The message to show when a file cannot be sent, or null when it can. */
export function documentProblem(file: File): string | null {
  const pdf = file.type === "application/pdf";
  if (!pdf && !IMAGE_TYPES.includes(file.type))
    return "Only images (JPG, PNG, WebP) and PDF files can be added.";
  if (pdf && file.size > PDF_MAX)
    return "This PDF is larger than 10 MB. Choose a smaller one.";
  if (!pdf && file.size > IMAGE_MAX)
    return "This image is larger than 2 MB. Choose a smaller one.";
  return null;
}

/**
 * Medical documents of one booking or one patient, with a button to add one
 * to a booking. `base` is the portal's document route.
 */
export function DocumentsPanel({
  api,
  base,
  appointmentId,
  patientId,
  title = "Medical documents",
  canAdd = false,
}: {
  api: Api;
  base: "doctor/document" | "admin/document";
  appointmentId?: number;
  patientId?: number;
  title?: string;
  /** Needs an `appointmentId`: documents are added to a booking. */
  canAdd?: boolean;
}) {
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const key = ["documents", base, appointmentId ?? null, patientId ?? null];
  const list = useInfiniteQuery({
    queryKey: key,
    initialPageParam: undefined as number | undefined,
    queryFn: ({ pageParam }) =>
      api<Page>(base, {
        query: { appointmentId, patientId, cursor: pageParam, limit: 20 },
      }),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });

  const add = useMutation({
    mutationFn: (file: File) => {
      const body = new FormData();
      body.append("file", file);
      body.append("appointmentId", String(appointmentId));
      body.append("title", file.name.replace(/\.[^.]+$/, ""));
      return api<MedicalDocument>(base, { method: "POST", body });
    },
    onSuccess: async () => {
      toast.success("Document added");
      await list.refetch();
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
    <PanelCard
      icon={Paperclip}
      title={title}
      actions={
        canAdd && appointmentId ? (
          <>
            <input
              ref={input}
              type="file"
              hidden
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) => pick(e.target.files?.[0])}
            />
            <Button
              variant="secondary"
              loading={add.isPending}
              onClick={() => input.current?.click()}
            >
              <Upload className="size-4" aria-hidden />
              Add document
            </Button>
          </>
        ) : undefined
      }
      bodyClassName="p-0"
    >
      {list.isLoading ? (
        <Spinner />
      ) : list.error ? (
        <ErrorState
          message={errorMessage(list.error)}
          onRetry={() => list.refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="No documents"
          description="Images up to 2 MB and PDF files up to 10 MB can be added."
        />
      ) : (
        <ul className="divide-y divide-zinc-100">
          {items.map((d) => {
            const Icon = d.kind === "PDF" ? FileText : ImageIcon;
            return (
              <li key={d.id} className="flex items-center gap-3 px-5 py-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-600/10 text-teal-700">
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
                  {d.description && (
                    <p className="line-clamp-2 text-xs text-zinc-600">
                      {d.description}
                    </p>
                  )}
                  <p className="text-xs text-zinc-500">
                    {d.kind} · {size(d.sizeBytes)} ·{" "}
                    {BY[d.uploadedBy.type ?? ""] ?? "Unknown"}
                    {d.uploadedBy.name ? ` (${d.uploadedBy.name})` : ""} ·{" "}
                    {formatDateTime(d.createdAt)}
                    {d.attachedTo.length > 0
                      ? ` · ${[...new Set(d.attachedTo.map((x) => x.doctorName))].join(", ")}`
                      : ""}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {list.hasNextPage && (
        <div className="border-t border-zinc-100 p-3 text-center">
          <Button
            variant="secondary"
            loading={list.isFetchingNextPage}
            onClick={() => list.fetchNextPage()}
          >
            Load more
          </Button>
        </div>
      )}
    </PanelCard>
  );
}
