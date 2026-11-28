import { Loader2 } from "lucide-react";

export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 py-12 text-sm font-medium text-zinc-500"
    >
      <Loader2 className="size-5 animate-spin text-teal-600" aria-hidden />
      {label}
    </div>
  );
}
