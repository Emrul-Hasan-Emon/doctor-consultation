"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/apps/doctor/lib/api";
import type { DoctorProfile, DoctorSummary } from "@/apps/doctor/lib/types";

export const useProfile = () =>
  useQuery({
    queryKey: ["profile"],
    queryFn: () => api<DoctorProfile>("doctor/doctor/profile"),
  });

/** Shared by the dashboard and the sidebar badge. Refreshed every minute. */
export const useSummary = () =>
  useQuery({
    queryKey: ["summary"],
    queryFn: () => api<DoctorSummary>("doctor/appointment/summary"),
    refetchInterval: 60_000,
  });
