import type { ReactNode } from "react";
import { T } from "@/shared/i18n/translate";

/** Label/value grid for detail pages. Empty values show a dash. */
export function DescriptionList({
  items,
}: {
  items: { label: string; value: ReactNode }[];
}) {
  return (
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((i) => (
        <div key={i.label}>
          <dt className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
            <T>{i.label}</T>
          </dt>
          <dd className="mt-1.5 text-sm font-medium text-zinc-900">
            {i.value || <span className="text-zinc-400">-</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
