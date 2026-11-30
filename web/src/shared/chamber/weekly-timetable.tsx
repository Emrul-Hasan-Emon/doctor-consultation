import Link from "next/link";
import { cn } from "@/shared/lib/cn";
import { formatTime, WEEKDAYS } from "@/shared/lib/format";
import type { Chamber } from "@/shared/chamber/types";
import { CHAMBER_TYPES, ChamberTypeBadge } from "./chamber-types";

/** A doctor's whole week: every chamber and online hours on one grid. */
export function WeeklyTimetable({
  chambers,
  editHref,
}: {
  chambers: Chamber[];
  /** Where a block leads. */
  editHref: (chamberId: number) => string;
}) {
  const active = chambers.filter((c) => c.isActive);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {(["HOSPITAL", "SELF", "ONLINE"] as const).map((type) => (
          <ChamberTypeBadge key={type} type={type} />
        ))}
      </div>
      <ul className="divide-y divide-zinc-100">
        {WEEKDAYS.map((w) => {
          const blocks = active
            .flatMap((chamber) => {
              const day = chamber.days.find((d) => d.weekday === w.value);
              if (!day || day.isOff) return [];
              return day.turns
                .filter((t) => t.isActive !== false)
                .map((turn) => ({ chamber, turn }));
            })
            .sort((a, b) => a.turn.startTime.localeCompare(b.turn.startTime));
          return (
            <li key={w.value} className="flex flex-wrap gap-3 py-2.5">
              <span className="w-24 shrink-0 pt-1.5 text-sm font-semibold text-zinc-600">
                {w.en}
              </span>
              {blocks.length === 0 ? (
                <span className="pt-1.5 text-sm text-zinc-400">-</span>
              ) : (
                <span className="flex flex-wrap gap-2">
                  {blocks.map(({ chamber, turn }) => (
                    <Link
                      key={`${chamber.id}-${turn.id}`}
                      href={editHref(chamber.id)}
                      className={cn(
                        "rounded-md border px-3 py-1.5 text-xs transition-shadow hover:shadow-card",
                        CHAMBER_TYPES[chamber.chamberType].block,
                      )}
                    >
                      <span className="block font-bold">
                        {formatTime(turn.startTime)} -{" "}
                        {formatTime(turn.endTime)}
                      </span>
                      <span className="block">
                        {chamber.chamberType === "ONLINE"
                          ? "Online"
                          : (chamber.hospital?.name ??
                            chamber.name ??
                            "Own chamber")}
                      </span>
                    </Link>
                  ))}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
