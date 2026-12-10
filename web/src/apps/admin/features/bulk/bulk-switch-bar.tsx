"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/shared/ui/button";
import { useToast } from "@/shared/ui/toast";
import { api, errorMessage } from "@/apps/admin/lib/api";

interface Result {
  requested: number;
  done: number;
  failed: { id: number; message: string }[];
}

/** Shown above a list while rows are ticked: switch them all on or off. */
export function BulkSwitchBar({
  kind,
  ids,
  queryKey,
  onDone,
}: {
  kind: "doctor" | "patient";
  ids: number[];
  /** The list to reload afterwards. */
  queryKey: string;
  onDone: () => void;
}) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const run = useMutation({
    mutationFn: (isActive: boolean) =>
      api<Result>("admin/bulk/set-active", {
        method: "POST",
        body: { kind, ids, isActive },
      }),
    onSuccess: async (r) => {
      if (r.failed.length) {
        toast.error(
          `${r.done} changed, ${r.failed.length} failed: ${r.failed[0].message}`,
        );
      } else {
        toast.success(`${r.done} changed`);
      }
      await queryClient.invalidateQueries({ queryKey: [queryKey] });
      onDone();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  if (!ids.length) return null;
  return (
    <div
      role="region"
      aria-label="Bulk actions"
      className="flex flex-wrap items-center gap-3 border-b border-teal-200 bg-teal-50 px-5 py-2.5 text-sm"
    >
      <span className="font-semibold text-teal-900">{ids.length} selected</span>
      <Button
        size="sm"
        variant="secondary"
        loading={run.isPending && run.variables === true}
        disabled={run.isPending}
        onClick={() => run.mutate(true)}
      >
        Switch on
      </Button>
      <Button
        size="sm"
        variant="secondary"
        loading={run.isPending && run.variables === false}
        disabled={run.isPending}
        onClick={() => run.mutate(false)}
      >
        Switch off
      </Button>
      <Button
        size="sm"
        variant="ghost"
        onClick={onDone}
        disabled={run.isPending}
      >
        Clear
      </Button>
    </div>
  );
}
