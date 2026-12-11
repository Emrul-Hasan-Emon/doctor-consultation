import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { T } from "@/shared/i18n/translate";

export function Card({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-card",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function CardHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 bg-linear-to-r from-teal-50/60 to-white px-6 py-4">
      <div>
        <h2 className="text-[15px] font-bold tracking-tight text-zinc-900">
          <T>{title}</T>
        </h2>
        {description && (
          <p className="mt-0.5 text-[13px] text-zinc-500">
            <T>{description}</T>
          </p>
        )}
      </div>
      {actions}
    </header>
  );
}

export function CardBody({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={cn("p-6", className)}>{children}</div>;
}
