"use client";

import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { T } from "@/shared/i18n/translate";

export interface TabItem {
  key: string;
  label: string;
  count?: number;
}

export function Tabs({
  items,
  active,
  onChange,
}: {
  items: TabItem[];
  active: string;
  onChange: (key: string) => void;
}) {
  return (
    <div
      role="tablist"
      className="mb-5 flex w-fit max-w-full gap-1 overflow-x-auto rounded-lg border border-zinc-200 bg-white p-1 shadow-xs"
    >
      {items.map((t) => (
        <button
          key={t.key}
          role="tab"
          aria-selected={active === t.key}
          onClick={() => onChange(t.key)}
          className={cn(
            "cursor-pointer whitespace-nowrap rounded-md px-4 py-1.5 text-[13px] font-semibold transition-colors",
            active === t.key
              ? "bg-ink-800 text-white shadow-sm"
              : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800",
          )}
        >
          <T>{t.label}</T>
          {t.count !== undefined && (
            <span className="ml-2 rounded-full bg-zinc-500/15 px-1.5 text-[11px]">
              {t.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export const TabPanel = ({ children }: { children: ReactNode }) => (
  <div role="tabpanel">{children}</div>
);
