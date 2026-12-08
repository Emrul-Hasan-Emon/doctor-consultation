import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/shared/lib/cn";

/** A titled block of a long form, with an accent icon. */
export function FormSection({
  id,
  title,
  description,
  icon: Icon,
  children,
  className,
}: {
  /** Lets the side navigation scroll here. */
  id?: string;
  title: string;
  description?: string;
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-4 overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-card",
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

export const sectionId = (title: string) =>
  title.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/** A long form with a sticky list of its sections beside it. */
export function FormLayout({
  sections,
  children,
}: {
  sections: { title: string; icon?: LucideIcon }[];
  children: ReactNode;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[210px_minmax(0,1fr)] lg:items-start">
      <nav
        aria-label="Sections"
        className="sticky top-4 hidden flex-col gap-0.5 rounded-2xl border border-zinc-200/80 bg-white p-2 shadow-card lg:flex"
      >
        {sections.map(({ title, icon: Icon }) => (
          <a
            key={title}
            href={`#${sectionId(title)}`}
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-zinc-600 transition-colors hover:bg-teal-50 hover:text-teal-700"
          >
            {Icon && <Icon className="size-4 text-zinc-400" aria-hidden />}
            {title}
          </a>
        ))}
      </nav>
      <div className="flex min-w-0 flex-col gap-6">{children}</div>
    </div>
  );
}
