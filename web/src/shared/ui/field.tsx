import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { T } from "@/shared/i18n/translate";

interface Props {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

/** Label, control, hint and error. Pass the control as children. */
export function Field({
  label,
  error,
  hint,
  required,
  className,
  children,
}: Props) {
  return (
    <label className={cn("flex flex-col gap-1", className)}>
      <span className="text-sm font-medium text-zinc-700">
        <T>{label}</T>
        {required && <span className="ml-0.5 text-red-600">*</span>}
      </span>
      {children}
      {hint && !error && <span className="text-xs text-zinc-500">
          <T>{hint}</T>
        </span>}
      {error && (
        <span role="alert" className="text-xs text-red-600">
          <T>{error}</T>
        </span>
      )}
    </label>
  );
}
