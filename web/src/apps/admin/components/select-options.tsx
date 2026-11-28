"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/apps/admin/lib/api";
import type { District, Division, GeoLevel, Ref } from "@/apps/admin/lib/types";

/** Active rows of one geo level, under the given parent. */
function useGeoOptions<T>(
  level: GeoLevel,
  parent: Record<string, number | null | undefined>,
  enabled: boolean,
) {
  return useQuery({
    queryKey: ["geo", "options", level, parent],
    queryFn: () => api<T[]>(`admin/geo/${level}/options`, { query: parent }),
    enabled,
    staleTime: 60_000,
  });
}

export const useDivisions = () => useGeoOptions<Division>("division", {}, true);

export const useDistricts = (divisionId: number | null | undefined) =>
  useGeoOptions<District>("district", { divisionId }, !!divisionId);

export const useAreas = (districtId: number | null | undefined) =>
  useGeoOptions<Ref>("area", { districtId }, !!districtId);

export const useSubAreas = (areaId: number | null | undefined) =>
  useGeoOptions<Ref>("sub-area", { areaId }, !!areaId);
