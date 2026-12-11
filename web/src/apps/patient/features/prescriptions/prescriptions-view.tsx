"use client";

import Link from "next/link";
import { useInfiniteQuery } from "@tanstack/react-query";
import { FileText } from "lucide-react";
import { Avatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { EmptyState, ErrorState } from "@/shared/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";
import { Spinner } from "@/shared/ui/spinner";
import { bilingual, formatDate } from "@/shared/lib/format";
import { api, errorMessage } from "@/apps/patient/lib/api";
import type { PrescriptionItem } from "@/apps/patient/lib/types";
import { T } from "@/shared/i18n/translate";

/** What the patient's doctors wrote for them, newest first. */
export function PrescriptionsView() {
  const list = useInfiniteQuery({
    queryKey: ["prescriptions"],
    initialPageParam: undefined as number | undefined,
    queryFn: ({ pageParam }) =>
      api<{ items: PrescriptionItem[]; nextCursor: number | null }>(
        "patient/prescription",
        { query: { cursor: pageParam, limit: 20 } },
      ),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
  const items = list.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <>
      <PageHeader
        title="Prescriptions"
        description="Everything your doctors have written for you."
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
            title="No prescriptions yet"
            description="They appear here once a doctor completes one for you."
          />
        </Card>
      )}
      {items.length > 0 && (
        <Card>
          <ul className="divide-y divide-zinc-100">
            {items.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/patient/prescriptions/${p.id}`}
                  className="flex items-center gap-4 px-5 py-4 hover:bg-zinc-50"
                >
                  <Avatar
                    name={p.doctorName}
                    src={p.doctorPicUrl}
                    className="size-11"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 font-semibold text-zinc-900">
                      <FileText className="size-4 text-teal-600" aria-hidden />
                      <T>Prescription</T>
                      {p.sequence > 1 ? ` ${p.sequence}` : ""}
                    </p>
                    <p className="truncate text-sm text-zinc-500">
                      {bilingual(p.doctorName, p.doctorNameBN)},{" "}
                      {formatDate(p.appointmentDate)}
                    </p>
                  </div>
                  {p.followUpDate && (
                    <span className="hidden text-xs text-zinc-500 sm:block">
                      <T>Follow up</T> {formatDate(p.followUpDate)}
                    </span>
                  )}
                </Link>
              </li>
            ))}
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
    </>
  );
}
