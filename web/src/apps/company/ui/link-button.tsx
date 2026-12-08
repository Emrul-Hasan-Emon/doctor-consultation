import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/cn";

const VARIANT = {
  /** The main call to action, glowing on a dark background. */
  primary:
    "bg-linear-to-b from-teal-300 to-emerald-500 text-ink-900 shadow-lg shadow-teal-500/25 hover:from-teal-200 hover:to-emerald-400 hover:shadow-teal-400/40",
  /** Frosted glass, for the second button on a dark background. */
  glass:
    "border border-white/20 bg-white/10 text-white backdrop-blur hover:border-white/35 hover:bg-white/15",
  /** For a light background. */
  outline:
    "border border-zinc-300 bg-white text-zinc-900 shadow-xs hover:border-zinc-400 hover:bg-zinc-50",
  /** The main button on a light background. */
  dark: "bg-ink-900 text-white shadow-md shadow-ink-900/20 hover:bg-ink-700",
};

interface Props extends ComponentProps<typeof Link> {
  variant?: keyof typeof VARIANT;
}

/** A link that looks like a button. */
export function LinkButton({ variant = "primary", className, ...rest }: Props) {
  return (
    <Link
      className={cn(
        "inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400",
        VARIANT[variant],
        className,
      )}
      {...rest}
    />
  );
}
