"use client";

import {
  useAreas,
  useDistricts,
  useDivisions,
  useSubAreas,
} from "@/apps/admin/components/select-options";
import {
  GeoFields as SharedGeoFields,
  geoId,
  type GeoFieldsProps,
  type GeoOptions,
  type GeoValue,
} from "@/shared/forms/geo-fields";

export {
  EMPTY_GEO,
  geoId,
  toGeoValue,
  type GeoValue,
} from "@/shared/forms/geo-fields";

export function useAdminGeo(value: GeoValue): GeoOptions {
  const divisions = useDivisions();
  const districts = useDistricts(geoId(value.divisionId));
  const areas = useAreas(geoId(value.districtId));
  const subAreas = useSubAreas(geoId(value.areaId));
  return {
    divisionId: divisions.data,
    districtId: districts.data,
    areaId: areas.data,
    subAreaId: subAreas.data,
  };
}

/** Cascading division, district, area and sub area selects. */
export function GeoFields(props: GeoFieldsProps) {
  return <SharedGeoFields {...props} useOptions={useAdminGeo} />;
}
