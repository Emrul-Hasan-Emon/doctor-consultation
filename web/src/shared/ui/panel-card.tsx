import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/shared/lib/cn";
import { T } from "@/shared/i18n/translate";

/** A card for a tab or a group of facts: icon tile, title, actions. */
export function PanelCard({
  icon: Icon,
  title,
  description,
  actions,
  children,
  className,
  bodyClassName,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Pass "p-0" for a table that should touch the card edges. */
  bodyClassName?: string;
}) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-card",
        className,
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 bg-linear-to-r from-teal-50/60 to-white px-5 py-3.5">
        <div className="flex min-w-0 items-center gap-3">
          {Icon && (
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-teal-600/10 text-teal-700">
              <Icon className="size-[18px]" aria-hidden />
            </span>
          )}
          <div className="min-w-0">
            <h2 className="text-[15px] font-bold tracking-tight text-zinc-900">
              <T>{title}</T>
            </h2>
            {description && (
              <p className="mt-0.5 text-[13px] text-zinc-500">
                <T>{description}</T>
              </p>
            )}
          </div>
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </header>
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}
