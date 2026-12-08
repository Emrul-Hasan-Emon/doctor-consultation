import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

/** A picture of the system in a window, with a soft glow under it. */
export function BrowserFrame({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative", className)}>
      <div
        aria-hidden
        className="absolute inset-x-8 -bottom-6 -z-10 h-24 rounded-full bg-teal-500/30 blur-3xl"
      />
      <div className="overflow-hidden rounded-2xl border border-white/15 bg-ink-800 shadow-pop ring-1 ring-black/10">
        <div
          aria-hidden
          className="flex items-center gap-1.5 border-b border-white/10 bg-ink-900 px-4 py-3"
        >
          <span className="size-2.5 rounded-full bg-white/20" />
          <span className="size-2.5 rounded-full bg-white/20" />
          <span className="size-2.5 rounded-full bg-white/20" />
        </div>
        {children}
      </div>
    </div>
  );
}
