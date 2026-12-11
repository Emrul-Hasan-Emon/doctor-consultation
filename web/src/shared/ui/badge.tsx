import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { Tr } from "@/shared/i18n/translate";

export type Tone =
  "gray" | "green" | "red" | "amber" | "blue" | "teal" | "violet";

const TONE: Record<Tone, string> = {
  gray: "bg-zinc-100 text-zinc-700 ring-zinc-500/15",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  red: "bg-red-50 text-red-700 ring-red-600/20",
  amber: "bg-amber-50 text-amber-800 ring-amber-600/25",
  blue: "bg-blue-50 text-blue-700 ring-blue-600/20",
  teal: "bg-teal-50 text-teal-800 ring-teal-600/20",
  violet: "bg-violet-50 text-violet-700 ring-violet-600/20",
};

export function Badge({
  tone = "gray",
  children,
}: {
  tone?: Tone;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
        TONE[tone],
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      <Tr>{children}</Tr>
    </span>
  );
}

export const ActiveBadge = ({ active }: { active: boolean }) => (
  <Badge tone={active ? "green" : "gray"}>
    {active ? "Active" : "Inactive"}
  </Badge>
);
