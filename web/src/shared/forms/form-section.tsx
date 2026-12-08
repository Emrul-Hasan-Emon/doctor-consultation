import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/shared/lib/cn";

/** A titled block of a long form, with an accent icon. */
export function FormSection({
  title,
  description,
  icon: Icon,
  children,
  className,
}: {
  title: string;
  description?: string;
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-card",
        className,
      )}
    >
      <header className="flex items-center gap-3 border-b border-zinc-100 bg-linear-to-r from-teal-50/70 to-white px-6 py-4">
        {Icon && (
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-teal-600/10 text-teal-700">
            <Icon className="size-[18px]" aria-hidden />
          </span>
        )}
        <div>
          <h2 className="text-[15px] font-bold tracking-tight text-zinc-900">
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 text-[13px] text-zinc-500">{description}</p>
          )}
        </div>
      </header>
      <div className="flex flex-col gap-5 p-6">{children}</div>
    </section>
  );
}

/** Save and cancel, kept in view while a long form is scrolled. */
export function StickyActions({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-end gap-2 rounded-2xl border border-zinc-200/80 bg-white/90 px-4 py-3 shadow-lift backdrop-blur">
      {children}
    </div>
  );
}
