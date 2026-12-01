"use client";

import { useQuery } from "@tanstack/react-query";
import { useHydrated } from "@/shared/lib/use-hydrated";
import { api } from "@/apps/doctor/lib/api";
import type {
  DoctorProfile,
  DoctorSummary,
  PortalUser,
} from "@/apps/doctor/lib/types";

/*
 * The sidebar loads these before a page has hydrated, so both hold their data
 * back until then: the page must first match what the server rendered.
 */

/** Who is signed in: the doctor, or one of their staff. */
export function useSession() {
  const hydrated = useHydrated();
  const query = useQuery({
    queryKey: ["session"],
    queryFn: () => api<PortalUser>("auth/doctor/session"),
  });
  return { ...query, data: hydrated ? query.data : undefined };
}

/** True once it is known that staff, not the doctor, is signed in. */
export const useIsStaff = () => useSession().data?.type === "DOCTOR_STAFF";

export function useProfile() {
  const hydrated = useHydrated();
  const query = useQuery({
    queryKey: ["profile"],
    queryFn: () => api<DoctorProfile>("doctor/doctor/profile"),
  });
  return { ...query, data: hydrated ? query.data : undefined };
}

/** Shared by the dashboard and the sidebar badge. Refreshed every minute. */
export const useSummary = () =>
  useQuery({
    queryKey: ["summary"],
    queryFn: () => api<DoctorSummary>("doctor/appointment/summary"),
    refetchInterval: 60_000,
  });
