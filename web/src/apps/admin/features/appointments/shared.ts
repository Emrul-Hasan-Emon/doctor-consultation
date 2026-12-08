import { api } from "@/apps/admin/lib/api";
import { bilingual } from "@/shared/lib/format";
import type { Option } from "@/shared/forms/async-select";
import { chamberLabel } from "@/shared/lib/chamber";
import type {
  ChamberListItem,
  DoctorOption,
  Paginated,
} from "@/apps/admin/lib/types";

export async function fetchDoctorOptions(search: string): Promise<Option[]> {
  const rows = await api<DoctorOption[]>("admin/doctor/options", {
    query: { search },
  });
  return rows.map((d) => ({
    id: d.id,
    label: bilingual(d.name, d.nameBN),
    sublabel: d.specialityName,
  }));
}

/** Chambers to filter by, narrowed to one doctor when one is chosen. */
export async function fetchChamberOptions(
  search: string,
  doctorId?: string,
): Promise<Option[]> {
  const page = await api<Paginated<ChamberListItem>>("admin/chamber", {
    query: { search, doctorId, limit: 20 },
  });
  return page.items.map((c) => ({
    id: c.id,
    label: chamberLabel(c),
    sublabel: bilingual(c.doctor.name, c.doctor.nameBN),
  }));
}

export { chamberLabel };
