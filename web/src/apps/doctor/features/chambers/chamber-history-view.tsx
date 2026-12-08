"use client";

import { ChamberHistoryPage } from "@/shared/chamber/chamber-history";
import { api } from "@/apps/doctor/lib/api";

/** Every change of one chamber. */
export function ChamberHistoryView({ chamberId }: { chamberId: number }) {
  return (
    <ChamberHistoryPage
      api={api}
      scope="doctor"
      chamberId={chamberId}
      chamberHref={`/doctor/chambers/${chamberId}/edit`}
    />
  );
}
