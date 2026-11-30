import { bilingual } from "@/shared/lib/format";
import type { ChamberType } from "@/shared/lib/types";

/** A chamber by its own name, else by what and where it is. */
export function chamberLabel(c: {
  name: string | null;
  nameBN: string | null;
  chamberType: ChamberType;
  hospital: { name: string; nameBN: string | null } | null;
}): string {
  if (c.name) return bilingual(c.name, c.nameBN);
  if (c.chamberType === "ONLINE") return "Online consultation";
  if (c.hospital) return bilingual(c.hospital.name, c.hospital.nameBN);
  return c.chamberType === "SELF" ? "Own chamber" : "Hospital chamber";
}
