import type {
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/shared/lib/cn";

const base =
  "block rounded-md border bg-white px-3 text-sm text-zinc-900 shadow-xs transition-colors placeholder:text-zinc-400 hover:border-zinc-400 focus:border-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-600/15 disabled:bg-zinc-100 disabled:text-zinc-500";

/** Full width unless the caller sets a width; both classes would clash. */
const width = (className?: string) =>
  /(^|\s)w-/.test(className ?? "") ? "" : "w-full";

export function Input({
  className,
  invalid,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return (
    <input
      className={cn(
        base,
        width(className),
        "h-10",
        invalid ? "border-red-500" : "border-zinc-300",
        className,
      )}
      {...rest}
    />
  );
}

export function Textarea({
  className,
  invalid,
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return (
    <textarea
      className={cn(
        base,
        width(className),
        "min-h-20 py-2",
        invalid ? "border-red-500" : "border-zinc-300",
        className,
      )}
      {...rest}
    />
  );
}

export function Select({
  className,
  invalid,
  children,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }) {
  return (
    <select
      className={cn(
        base,
        width(className),
        "h-10",
        invalid ? "border-red-500" : "border-zinc-300",
        className,
      )}
      {...rest}
    >
      {children}
    </select>
  );
}
