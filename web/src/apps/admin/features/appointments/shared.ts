import { api } from "@/apps/admin/lib/api";
import { bilingual } from "@/shared/lib/format";
import type { Option } from "@/shared/forms/async-select";
import type { DoctorOption } from "@/apps/admin/lib/types";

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

export { chamberLabel } from "@/shared/lib/chamber";
