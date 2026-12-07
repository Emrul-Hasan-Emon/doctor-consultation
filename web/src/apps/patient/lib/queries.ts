"use client";

import { useQuery } from "@tanstack/react-query";
import { useHydrated } from "@/shared/lib/use-hydrated";
import { api } from "@/apps/patient/lib/api";
import type {
  PatientDoctor,
  PatientProfile,
  PortalUser,
} from "@/apps/patient/lib/types";

/*
 * The shell loads these before a page has hydrated, so both hold their data
 * back until then: the page must first match what the server rendered.
 */

export function useSession() {
  const hydrated = useHydrated();
  const query = useQuery({
    queryKey: ["session"],
    queryFn: () => api<PortalUser>("auth/patient/session"),
  });
  return { ...query, data: hydrated ? query.data : undefined };
}

export function useProfile() {
  const hydrated = useHydrated();
  const query = useQuery({
    queryKey: ["profile"],
    queryFn: () => api<PatientProfile>("patient/patient/profile"),
  });
  return { ...query, data: hydrated ? query.data : undefined };
}

/** The doctor chosen at sign in. */
export function useCurrentDoctor(enabled = true) {
  return useQuery({
    queryKey: ["doctor", "current"],
    queryFn: () => api<PatientDoctor>("patient/doctor/current"),
    enabled,
  });
}
