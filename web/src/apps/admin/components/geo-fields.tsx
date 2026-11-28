"use client";

import { Field } from "@/shared/ui/field";
import { Select } from "@/shared/ui/input";
import {
  useAreas,
  useDistricts,
  useDivisions,
  useSubAreas,
} from "@/apps/admin/components/select-options";
import { bilingual } from "@/shared/lib/format";
import type { Ref } from "@/apps/admin/lib/types";

/** Chosen ids as select values; "" means none. */
export interface GeoValue {
  divisionId: string;
  districtId: string;
  areaId: string;
  subAreaId: string;
}

export const EMPTY_GEO: GeoValue = {
  divisionId: "",
  districtId: "",
  areaId: "",
  subAreaId: "",
};

export const toGeoValue = (ids?: {
  divisionId?: number | null;
  districtId?: number | null;
  areaId?: number | null;
  subAreaId?: number | null;
}): GeoValue => ({
  divisionId: ids?.divisionId ? String(ids.divisionId) : "",
  districtId: ids?.districtId ? String(ids.districtId) : "",
  areaId: ids?.areaId ? String(ids.areaId) : "",
  subAreaId: ids?.subAreaId ? String(ids.subAreaId) : "",
});

export const geoId = (v: string) => (v ? Number(v) : null);

const LEVELS = [
  { key: "divisionId", label: "Division" },
  { key: "districtId", label: "District" },
  { key: "areaId", label: "Area" },
  { key: "subAreaId", label: "Sub area" },
] as const;

interface Props {
  value: GeoValue;
  onChange: (value: GeoValue) => void;
  /** How many levels to show, starting at division. */
  depth?: 1 | 2 | 3 | 4;
  /** How many of the shown levels are required. */
  required?: number;
  errors?: Partial<Record<keyof GeoValue, string>>;
  /** Names of saved choices, so an inactive one still shows. */
  saved?: Partial<Record<keyof GeoValue, Ref | null | undefined>>;
  disabled?: boolean;
}

/** Cascading division, district, area and sub area selects. */
export function GeoFields({
  value,
  onChange,
  depth = 4,
  required = 0,
  errors,
  saved,
  disabled,
}: Props) {
  const divisions = useDivisions();
  const districts = useDistricts(geoId(value.divisionId));
  const areas = useAreas(geoId(value.districtId));
  const subAreas = useSubAreas(geoId(value.areaId));
  const options: Record<keyof GeoValue, Ref[] | undefined> = {
    divisionId: divisions.data,
    districtId: districts.data,
    areaId: areas.data,
    subAreaId: subAreas.data,
  };

  const choose = (index: number, next: string) => {
    const out = { ...value };
    LEVELS.forEach(({ key }, i) => {
      if (i === index) out[key] = next;
      // Anything below the changed level no longer applies.
      else if (i > index) out[key] = "";
    });
    onChange(out);
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {LEVELS.slice(0, depth).map(({ key, label }, i) => {
        const list = options[key] ?? [];
        const kept = saved?.[key];
        const extra =
          kept &&
          String(kept.id) === value[key] &&
          !list.some((o) => o.id === kept.id)
            ? [kept]
            : [];
        const parentMissing = i > 0 && !value[LEVELS[i - 1].key];
        return (
          <Field
            key={key}
            label={label}
            required={i < required}
            error={errors?.[key]}
          >
            <Select
              value={value[key]}
              disabled={disabled || parentMissing}
              invalid={!!errors?.[key]}
              onChange={(e) => choose(i, e.target.value)}
            >
              <option value="">Select {label.toLowerCase()}</option>
              {[...extra, ...list].map((o) => (
                <option key={o.id} value={o.id}>
                  {bilingual(o.name, o.nameBN)}
                </option>
              ))}
            </Select>
          </Field>
        );
      })}
    </div>
  );
}
