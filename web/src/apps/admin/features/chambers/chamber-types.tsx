import { Badge } from "@/shared/ui/badge";
import type { ChamberType } from "@/apps/admin/lib/types";

export const CHAMBER_TYPES = {
  HOSPITAL: {
    label: "Hospital",
    tone: "teal",
    block: "border-teal-200 bg-teal-50 text-teal-900",
  },
  SELF: {
    label: "Own chamber",
    tone: "amber",
    block: "border-amber-200 bg-amber-50 text-amber-900",
  },
  ONLINE: {
    label: "Online",
    tone: "blue",
    block: "border-blue-200 bg-blue-50 text-blue-900",
  },
} as const;

export const ChamberTypeBadge = ({ type }: { type: ChamberType }) => (
  <Badge tone={CHAMBER_TYPES[type].tone}>{CHAMBER_TYPES[type].label}</Badge>
);
