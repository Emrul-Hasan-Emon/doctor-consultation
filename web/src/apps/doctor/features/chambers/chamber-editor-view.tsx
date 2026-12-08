"use client";

import {
  ChamberEditor,
  type ChamberPortal,
} from "@/shared/chamber/chamber-form";
import { ErrorState } from "@/shared/ui/empty-state";
import { Spinner } from "@/shared/ui/spinner";
import { useHydrated } from "@/shared/lib/use-hydrated";
import { api, errorMessage } from "@/apps/doctor/lib/api";
import { useProfile } from "@/apps/doctor/lib/queries";
import { ChamberBookings } from "./chamber-bookings";

/** The shared chamber editor, for the signed in doctor's own chambers. */
export function ChamberEditorView({
  chamberId,
  type,
}: {
  chamberId?: number;
  /** Preselects online consultation on a new chamber. */
  type?: "ONLINE";
}) {
  const { data: profile, error, refetch } = useProfile();
  // The sidebar may have cached the profile before this part hydrates.
  const hydrated = useHydrated();
  if (error)
    return (
      <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
    );
  if (!hydrated || !profile) return <Spinner />;

  const portal: ChamberPortal = {
    api,
    scope: "doctor",
    schedulePath: () => "doctor/schedule",
    listHref: "/doctor/chambers",
    editHref: (id) => `/doctor/chambers/${id}/edit`,
    historyHref: (id) => `/doctor/chambers/${id}/history`,
    bookings: (id) => <ChamberBookings chamberId={id} />,
    self: { id: profile.id, label: profile.name },
  };
  return <ChamberEditor portal={portal} chamberId={chamberId} type={type} />;
}
