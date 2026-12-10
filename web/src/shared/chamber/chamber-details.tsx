import { PAYMENT_MODE_LABEL } from "@/shared/payments/types";
import { CalendarDays, Coins, Info } from "lucide-react";
import { DescriptionList } from "@/shared/ui/description-list";
import { PanelCard } from "@/shared/ui/panel-card";
import { Badge } from "@/shared/ui/badge";
import {
  bilingual,
  formatMoney,
  formatTime,
  WEEKDAYS,
} from "@/shared/lib/format";
import { ChamberTypeBadge } from "./chamber-types";
import { rulesText } from "./fee-rules";
import type { Chamber } from "./types";

/** A chamber as plain facts. The edit form opens from the page's Edit button. */
export function ChamberDetails({
  chamber,
  showDoctor,
}: {
  chamber: Chamber;
  showDoctor: boolean;
}) {
  const online = chamber.chamberType === "ONLINE";
  const follow = rulesText(chamber.feeRules, "CONSULTATION");
  const report = rulesText(chamber.feeRules, "REPORT");
  return (
    <div className="space-y-6">
      <PanelCard icon={Info} title="Basic info" bodyClassName="p-5">
        <DescriptionList
          items={[
            ...(showDoctor
              ? [{ label: "Doctor", value: chamber.doctor.name }]
              : []),
            {
              label: "Name",
              value: bilingual(chamber.name, chamber.nameBN),
            },
            {
              label: "Type",
              value: <ChamberTypeBadge type={chamber.chamberType} />,
            },
            ...(chamber.hospital
              ? [{ label: "Hospital", value: chamber.hospital.name }]
              : []),
            ...(online
              ? []
              : [
                  { label: "Division", value: chamber.division?.name },
                  { label: "District", value: chamber.district?.name },
                  {
                    label: "Address",
                    value: bilingual(chamber.address, chamber.addressBN),
                  },
                ]),
            {
              label: "Status",
              value: (
                <Badge tone={chamber.isActive ? "green" : "gray"}>
                  {chamber.isActive ? "Active" : "Inactive"}
                </Badge>
              ),
            },
            {
              label: "Advance booking",
              value: `${chamber.advanceBookingDays} days`,
            },
            {
              label: "Description",
              value: bilingual(chamber.description, chamber.descriptionBN),
            },
          ]}
        />
      </PanelCard>

      <PanelCard icon={Coins} title="Fees" bodyClassName="p-5">
        <DescriptionList
          items={[
            { label: "Consultation fee", value: formatMoney(chamber.fee) },
            { label: "Follow-up fees", value: follow || "No follow-up fee" },
            {
              label: "Report show",
              value: chamber.chargesReportFee ? report : "Free",
            },
            {
              label: "Payment",
              value: PAYMENT_MODE_LABEL[chamber.paymentMode],
            },
            {
              label: "Report show serials",
              value:
                chamber.reportSerialMode === "SEPARATE"
                  ? "A separate list"
                  : "One list with consultations",
            },
          ]}
        />
      </PanelCard>

      <PanelCard
        icon={CalendarDays}
        title="Weekly schedule"
        bodyClassName="p-0"
      >
        <ul className="divide-y divide-zinc-100">
          {WEEKDAYS.map((w) => {
            const day = chamber.days.find((d) => d.weekday === w.value);
            const turns = (day?.turns ?? []).filter(
              (t) => t.isActive !== false,
            );
            return (
              <li
                key={w.value}
                className="flex flex-wrap gap-3 px-6 py-3 text-sm"
              >
                <span className="w-24 shrink-0 font-semibold text-zinc-600">
                  {w.en}
                </span>
                {day?.isOff || !turns.length ? (
                  <span className="text-zinc-400">
                    {day?.isOff ? "Off" : "No hours"}
                  </span>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {turns.map((t, i) => (
                      <span
                        key={t.id ?? i}
                        className="rounded-lg bg-zinc-50 px-3 py-1.5 text-zinc-800 ring-1 ring-zinc-200"
                      >
                        <span className="font-semibold">
                          {formatTime(t.startTime)} - {formatTime(t.endTime)}
                        </span>
                        <span className="ml-2 text-xs text-zinc-500">
                          {t.maxPatients} patients
                          {t.slotDurationMinutes
                            ? `, ${t.slotDurationMinutes} min each`
                            : ""}
                        </span>
                      </span>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </PanelCard>
    </div>
  );
}
