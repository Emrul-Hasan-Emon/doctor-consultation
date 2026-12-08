import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

/** The card around a table: filters on top, the table, paging underneath. */
export function ListCard({
  toolbar,
  children,
  className,
}: {
  toolbar?: ReactNode;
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
      {toolbar && (
        <div className="flex flex-wrap items-center gap-3 border-b border-zinc-100 bg-linear-to-r from-teal-50/50 to-white px-5 py-3.5">
          {toolbar}
        </div>
      )}
      {children}
    </section>
  );
}
