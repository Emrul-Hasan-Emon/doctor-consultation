import { isPlaceholder } from "@/apps/company/content/company";

/** Shows a value, highlighting it while it is still a placeholder. */
export function Text({ value }: { value: string }) {
  if (!isPlaceholder(value)) return value;
  return (
    <span className="rounded-sm bg-amber-100 px-1 text-amber-900 outline-1 outline-dashed outline-amber-500">
      {value}
    </span>
  );
}
