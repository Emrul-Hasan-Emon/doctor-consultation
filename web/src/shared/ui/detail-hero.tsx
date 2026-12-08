import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import type { BannerStat } from "./page-banner";

/** The top of a details page: who or what it is, its state, its actions. */
export function DetailHero({
  back,
  avatar,
  title,
  badges,
  lines,
  actions,
  stats,
}: {
  back: { href: string; label: string };
  avatar: ReactNode;
  title: string;
  badges?: ReactNode;
  /** Short lines under the title. */
  lines?: (string | null | undefined | false)[];
  actions?: ReactNode;
  stats?: BannerStat[];
}) {
  return (
    <>
      <Link
        href={back.href}
        className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-zinc-500 hover:text-teal-700"
      >
        <ArrowLeft className="size-3.5" aria-hidden />
        {back.label}
      </Link>
      <section className="mb-6 overflow-hidden rounded-2xl bg-linear-to-br from-ink-900 via-ink-800 to-ink-700 shadow-lift">
        <div className="flex flex-wrap items-start justify-between gap-6 p-6 sm:p-8">
          <div className="flex min-w-0 items-center gap-5">
            {avatar}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-white">
                  {title}
                </h1>
                {badges}
              </div>
              {lines?.filter(Boolean).map((line, i) => (
                <p
                  key={i}
                  className={
                    i === 0
                      ? "mt-1 text-sm text-teal-100/80"
                      : "mt-0.5 text-sm text-white/60"
                  }
                >
                  {line}
                </p>
              ))}
            </div>
          </div>
          {actions && (
            <div className="flex flex-wrap items-center gap-2">{actions}</div>
          )}
        </div>
        {stats && stats.length > 0 && (
          <div className="grid gap-3 border-t border-white/10 bg-black/10 p-4 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
            {stats.map(({ icon: Icon, label, value, onClick }) => {
              const body = (
                <>
                  <span className="grid size-9 place-items-center rounded-lg bg-teal-400/15 text-teal-300">
                    <Icon className="size-4.5" aria-hidden />
                  </span>
                  <span>
                    <span className="block text-lg font-bold leading-none text-white">
                      {value ?? "–"}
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
                  className={`${cls} cursor-pointer hover:bg-white/10`}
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
