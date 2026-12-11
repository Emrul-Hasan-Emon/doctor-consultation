"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, ImageIcon, Paperclip, Plus, X } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Modal } from "@/shared/ui/modal";
import { PanelCard } from "@/shared/ui/panel-card";
import { Spinner } from "@/shared/ui/spinner";
import { EmptyState } from "@/shared/ui/empty-state";
import { useToast } from "@/shared/ui/toast";
import { formatDateTime } from "@/shared/lib/format";
import type { MedicalDocument } from "@/shared/documents/documents-panel";
import { api, errorMessage } from "@/apps/patient/lib/api";
import type { PrescriptionItem } from "@/apps/patient/lib/types";
import { T, useT } from "@/shared/i18n/translate";

interface DocPage {
  items: MedicalDocument[];
  nextCursor: number | null;
}

/** What the doctor wrote at this visit. */
export function AppointmentPrescriptions({ id }: { id: number }) {
  const { data, isLoading } = useQuery({
    queryKey: ["prescriptions", "appointment", id],
    queryFn: () =>
      api<{ items: PrescriptionItem[] }>("patient/prescription", {
        query: { appointmentId: id, limit: 20 },
      }),
  });
  return (
    <PanelCard icon={FileText} title="Prescriptions" bodyClassName="p-0">
      {isLoading ? (
        <Spinner />
      ) : !data?.items.length ? (
        <EmptyState title="No prescription yet" />
      ) : (
        <ul className="divide-y divide-zinc-100">
          {data.items.map((p) => (
            <li key={p.id}>
              <Link
                href={`/patient/prescriptions/${p.id}`}
                className="flex items-center justify-between px-5 py-3 text-sm hover:bg-zinc-50"
              >
                <span className="font-semibold text-teal-700">
                  <T>Prescription</T>
                  {p.sequence > 1 ? ` ${p.sequence}` : ""}
                </span>
                <span className="text-xs text-zinc-500">
                  {p.completedAt ? formatDateTime(p.completedAt) : ""}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </PanelCard>
  );
}

/** Files shared with this booking, with a way to share more from the bag. */
export function AppointmentDocuments({
  id,
  canShare,
}: {
  id: number;
  canShare: boolean;
}) {
  const t = useT();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [choosing, setChoosing] = useState(false);
  const [picked, setPicked] = useState<number[]>([]);
  const key = ["documents", "appointment", id];
  const shared = useQuery({
    queryKey: key,
    queryFn: () =>
      api<DocPage>("patient/document", {
        query: { appointmentId: id, limit: 50 },
      }),
  });
  const bag = useQuery({
    queryKey: ["documents", "all"],
    queryFn: () => api<DocPage>("patient/document", { query: { limit: 50 } }),
    enabled: choosing,
  });
  const sharedIds = new Set(shared.data?.items.map((d) => d.id));
  const free = (bag.data?.items ?? []).filter((d) => !sharedIds.has(d.id));

  const refresh = () =>
    Promise.all(
      ["documents", "bag"].map((k) =>
        queryClient.invalidateQueries({ queryKey: [k] }),
      ),
    );
  const share = useMutation({
    mutationFn: () =>
      api(`patient/document/appointment/${id}`, {
        method: "PUT",
        body: { documentIds: [...sharedIds, ...picked] },
      }),
    onSuccess: async () => {
      toast.success(t("Shared with this booking"));
      setChoosing(false);
      setPicked([]);
      await refresh();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const unshare = useMutation({
    mutationFn: (documentId: number) =>
      api(`patient/document/appointment/${id}/${documentId}`, {
        method: "DELETE",
      }),
    onSuccess: refresh,
    onError: (e) => toast.error(errorMessage(e)),
  });

  const items = shared.data?.items ?? [];
  return (
    <>
      <PanelCard
        icon={Paperclip}
        title="Documents for this visit"
        actions={
          canShare ? (
            <Button variant="secondary" onClick={() => setChoosing(true)}>
              <Plus className="size-4" aria-hidden />
              Share a document
            </Button>
          ) : undefined
        }
        bodyClassName="p-0"
      >
        {shared.isLoading ? (
          <Spinner />
        ) : items.length === 0 ? (
          <EmptyState
            title="Nothing shared"
            description="Share reports or scans so your doctor can see them."
          />
        ) : (
          <ul className="divide-y divide-zinc-100">
            {items.map((d) => {
              const Icon = d.kind === "PDF" ? FileText : ImageIcon;
              return (
                <li key={d.id} className="flex items-center gap-3 px-5 py-3">
                  <Icon className="size-5 text-teal-700" aria-hidden />
                  <a
                    href={d.url}
                    target="_blank"
                    rel="noreferrer"
                    className="min-w-0 flex-1 truncate text-sm font-semibold text-teal-700 hover:underline"
                  >
                    {d.title || (d.kind === "PDF" ? "PDF file" : "Image")}
                  </a>
                  {canShare && (
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={t("Stop sharing")}
                      loading={unshare.isPending && unshare.variables === d.id}
                      onClick={() => unshare.mutate(d.id)}
                    >
                      <X className="size-4" aria-hidden />
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </PanelCard>
      {choosing && (
        <Modal
          open
          title="Share a document"
          onClose={() => setChoosing(false)}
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
                        checked={picked.includes(d.id)}
                        onChange={(e) =>
                          setPicked((p) =>
                            e.target.checked
                              ? [...p, d.id]
                              : p.filter((x) => x !== d.id),
                          )
                        }
                      />
                      <span className="truncate">
                        {d.title || (d.kind === "PDF" ? "PDF file" : "Image")}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setChoosing(false)}>
                Close
              </Button>
              <Button
                disabled={picked.length === 0}
                loading={share.isPending}
                onClick={() => share.mutate()}
              >
                Share
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
