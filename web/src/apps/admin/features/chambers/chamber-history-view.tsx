"use client";

import { ChamberHistoryPage } from "@/shared/chamber/chamber-history";
import { api } from "@/apps/admin/lib/api";

/** Every change of one chamber. */
export function ChamberHistoryView({ chamberId }: { chamberId: number }) {
  return (
    <ChamberHistoryPage
      api={api}
      scope="admin"
      chamberId={chamberId}
      chamberHref={`/admin/chambers/${chamberId}/edit`}
    />
  );
}
