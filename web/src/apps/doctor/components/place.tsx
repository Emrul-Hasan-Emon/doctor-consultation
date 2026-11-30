import { Badge } from "@/shared/ui/badge";
import { chamberLabel } from "@/shared/lib/chamber";
import type { DoctorAppointment } from "@/apps/doctor/lib/types";

/** Where the visit happens: an "Online" mark, or the chamber's name. */
export function Place({ chamber }: { chamber: DoctorAppointment["chamber"] }) {
  if (chamber.chamberType === "ONLINE") {
    return <Badge tone="teal">Online</Badge>;
  }
  return <span>{chamberLabel(chamber)}</span>;
}
