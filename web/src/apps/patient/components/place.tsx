import { Badge } from "@/shared/ui/badge";
import { chamberLabel } from "@/shared/lib/chamber";
import type { PatientAppointment } from "@/apps/patient/lib/types";
import { T } from "@/shared/i18n/translate";

/** Where the visit happens: an "Online" mark, or the chamber's name. */
export function Place({ chamber }: { chamber: PatientAppointment["chamber"] }) {
  if (chamber.chamberType === "ONLINE") {
    return <Badge tone="teal">Online</Badge>;
  }
  return (
    <span>
      <T>{chamberLabel(chamber)}</T>
    </span>
  );
}
