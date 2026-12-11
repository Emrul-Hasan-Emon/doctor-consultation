import type { ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/cn";
import { Tr } from "@/shared/i18n/translate";

type Variant = "primary" | "secondary" | "danger" | "ghost";
type Size = "sm" | "md";

const VARIANT: Record<Variant, string> = {
  primary:
    "bg-linear-to-b from-teal-600 to-teal-700 text-white shadow-sm shadow-teal-900/20 ring-1 ring-inset ring-white/10 hover:from-teal-700 hover:to-teal-800 disabled:from-zinc-300 disabled:to-zinc-300 disabled:shadow-none",
  secondary:
    "border border-zinc-200 bg-white text-zinc-800 shadow-xs hover:border-zinc-300 hover:bg-zinc-50 disabled:text-zinc-400",
  danger:
    "bg-linear-to-b from-red-600 to-red-700 text-white shadow-sm shadow-red-900/20 hover:from-red-700 hover:to-red-800 disabled:from-red-300 disabled:to-red-300 disabled:shadow-none",
  ghost:
    "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 disabled:text-zinc-400",
};
const SIZE: Record<Size, string> = {
  sm: "h-8 px-3 text-[13px]",
  md: "h-10 px-4 text-sm",
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  loading,
  className,
  children,
  disabled,
  type = "button",
  ...rest
}: Props) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 active:translate-y-px disabled:cursor-not-allowed disabled:active:translate-y-0",
        VARIANT[variant],
        SIZE[size],
        className,
      )}
      {...rest}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      <Tr>{children}</Tr>
    </button>
  );
}
