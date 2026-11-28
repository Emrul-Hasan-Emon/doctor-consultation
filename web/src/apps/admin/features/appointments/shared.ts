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

export function chamberLabel(c: {
  name: string | null;
  nameBN: string | null;
  chamberType: "SELF" | "HOSPITAL" | "ONLINE";
  hospital: { name: string; nameBN: string | null } | null;
}): string {
  if (c.name) return bilingual(c.name, c.nameBN);
  if (c.chamberType === "ONLINE") return "Online consultation";
  if (c.hospital) return bilingual(c.hospital.name, c.hospital.nameBN);
  return c.chamberType === "SELF" ? "Own chamber" : "Hospital chamber";
}
