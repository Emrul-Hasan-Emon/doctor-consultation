import Link from "next/link";
import { HeartPulse } from "lucide-react";
import { getCompany } from "@/apps/company/content/company";
import { localePath, type Lang } from "@/apps/company/content/language";
import { Text } from "@/apps/company/ui/text";
import { cn } from "@/shared/lib/cn";

/** The company's mark and name; replaced by the logo once there is one. */
export function Brand({
  lang,
  onClick,
  light,
}: {
  lang: Lang;
  onClick?: () => void;
  /** For a light background; the default suits the dark header and footer. */
  light?: boolean;
}) {
  return (
    <Link
      href={localePath(lang, "/")}
      onClick={onClick}
      className="flex min-w-0 items-center gap-3"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-teal-300 via-teal-400 to-emerald-500 text-ink-900 shadow-lg shadow-teal-500/30">
        <HeartPulse className="size-5" aria-hidden />
      </span>
      <span
        className={cn(
          "line-clamp-3 min-w-0 text-base leading-tight font-bold tracking-tight break-words sm:text-lg",
          light ? "text-zinc-900" : "text-white",
        )}
      >
        <Text value={getCompany(lang).name} />
      </span>
    </Link>
  );
}
