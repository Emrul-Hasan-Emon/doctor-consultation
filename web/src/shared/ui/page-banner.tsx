"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useHydrated } from "@/shared/lib/use-hydrated";
import { ArrowLeft, type LucideIcon } from "lucide-react";

export interface BannerStat {
  icon: LucideIcon;
  label: string;
  value: number | string | undefined;
  onClick?: () => void;
}

/** The top of a list page: icon, title, actions and a few headline numbers. */
export function PageBanner({
  icon: Icon,
  title,
  description,
  actions,
  stats,
  back,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  actions?: ReactNode;
  stats?: BannerStat[];
  back?: { href: string; label: string };
}) {
  // Numbers may come from the browser's cache: show them after hydration.
  const hydrated = useHydrated();
  return (
    <>
      {back && (
        <Link
          href={back.href}
          className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-zinc-500 hover:text-teal-700"
        >
          <ArrowLeft className="size-3.5" aria-hidden />
          {back.label}
        </Link>
      )}
      <section className="mb-6 overflow-hidden rounded-2xl bg-linear-to-br from-ink-900 via-ink-800 to-ink-700 shadow-lift">
        <div className="flex flex-wrap items-center justify-between gap-4 p-6">
          <div className="flex min-w-0 items-center gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-teal-400/15 text-teal-300 ring-1 ring-white/10">
              <Icon className="size-6" aria-hidden />
            </span>
            <div className="min-w-0">
              <h1 className="text-2xl font-bold leading-tight tracking-tight text-white">
                {title}
              </h1>
              {description && (
                <p className="mt-1 text-sm text-white/60">{description}</p>
              )}
            </div>
          </div>
          {actions && (
            <div className="flex flex-wrap items-center gap-2">{actions}</div>
          )}
        </div>
        {stats && stats.length > 0 && (
          <div className="grid gap-3 border-t border-white/10 bg-black/10 p-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map(({ icon: StatIcon, label, value, onClick }) => {
              const body = (
                <>
                  <span className="grid size-9 place-items-center rounded-lg bg-teal-400/15 text-teal-300">
                    <StatIcon className="size-4.5" aria-hidden />
                  </span>
                  <span>
                    <span className="block text-xl font-bold leading-none text-white">
                      {hydrated ? (value ?? "–") : "–"}
                    </span>
                    <span className="text-xs text-white/60">{label}</span>
                  </span>
                </>
              );
              const cls =
                "flex items-center gap-3 rounded-xl bg-white/5 px-4 py-3 text-left ring-1 ring-white/10";
              return onClick ? (
                <button
                  key={label}
                  type="button"
                  onClick={onClick}
                  className={`${cls} cursor-pointer transition-colors hover:bg-white/10`}
                >
                  {body}
                </button>
              ) : (
                <div key={label} className={cls}>
                  {body}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
