import { Badge, type Tone } from "@/shared/ui/badge";
import { formatDate, formatDateTime, formatTime } from "@/shared/lib/format";
import { ACTOR_LABEL, type ActivityItem } from "./types";

const TONE: Record<string, Tone> = {
  appointment: "teal",
  auth: "violet",
  prescription: "blue",
};

/** Colour by the first word of the action: appointment, auth, and so on. */
export function areaTone(action: string): Tone {
  const head = action.toLowerCase().split(/[._]/)[0];
  return TONE[head] ?? "gray";
}

/** Who did it: "Admin Asif" or "Staff Front Desk", and for whom. */
export function actorText(item: ActivityItem): string {
  const role = ACTOR_LABEL[item.actor.type];
  return item.actor.name
    ? `${role} ${item.actor.name}`
    : `${role} #${item.actor.id}`;
}

/** The appointment an entry is about, in one line. */
export function appointmentText(item: ActivityItem): string | null {
  const a = item.appointment;
  if (!a) return null;
  return `${a.patientName ?? `Patient #${a.patientId}`} with ${
    a.doctorName ?? `doctor #${a.doctorId}`
  }, ${formatDate(a.date)} ${formatTime(a.startTime)}`;
}

/** One entry as a timeline step. */
export function ActivityStep({
  item,
  showAppointment = true,
}: {
  item: ActivityItem;
  showAppointment?: boolean;
}) {
  const about = showAppointment ? appointmentText(item) : null;
  return (
    <li className="relative">
      <span
        aria-hidden
        className="absolute -left-[26px] top-1.5 size-2.5 rounded-full bg-teal-600"
      />
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm font-medium text-zinc-900">{item.label}</p>
        <Badge tone={areaTone(item.action)}>{item.entityType}</Badge>
      </div>
      {item.detail && <p className="text-sm text-zinc-700">{item.detail}</p>}
      {about && <p className="text-sm text-zinc-600">{about}</p>}
      <p className="text-xs text-zinc-500">
        {formatDateTime(item.at)} by {actorText(item)}
        {item.ip ? ` from ${item.ip}` : ""}
      </p>
    </li>
  );
}
