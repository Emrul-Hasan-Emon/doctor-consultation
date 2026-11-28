import { cn } from "@/shared/lib/cn";

const TINTS = [
  "bg-teal-100 text-teal-800",
  "bg-sky-100 text-sky-800",
  "bg-violet-100 text-violet-800",
  "bg-amber-100 text-amber-800",
  "bg-rose-100 text-rose-800",
  "bg-emerald-100 text-emerald-800",
];

/** Titles that should not become an initial. */
const TITLES = /^(dr|prof|mr|mrs|ms|md)\.?$/i;

function initials(name: string) {
  // Initials come from the English half of "English · বাংলা".
  const words = name.split(" · ")[0].trim().split(/\s+/);
  const named = words.filter((w) => !TITLES.test(w));
  const use = named.length ? named : words;
  const first = use[0]?.[0] ?? "?";
  const last = use.length > 1 ? (use[use.length - 1][0] ?? "") : "";
  return (first + last).toUpperCase();
}

/** Initials in a tint picked from the name, so a name keeps its colour. */
export function Avatar({
  name,
  src,
  className,
}: {
  name: string;
  /** Photo or logo; initials are shown without one. */
  src?: string | null;
  className?: string;
}) {
  if (src) {
    return (
      // Uploads live on the API or S3, outside the Next image optimizer.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        className={cn(
          "size-9 shrink-0 rounded-full border border-zinc-200 bg-white object-cover",
          className,
        )}
      />
    );
  }
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + (ch.codePointAt(0) ?? 0)) >>> 0;
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold",
        TINTS[hash % TINTS.length],
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}

/** Avatar with a name and an optional second line, for table cells. */
export function Person({
  name,
  sub,
  src,
}: {
  name: string;
  sub?: string | null;
  src?: string | null;
}) {
  return (
    <span className="flex items-center gap-3">
      <Avatar name={name} src={src} />
      <span className="min-w-0">
        <span className="block font-semibold text-zinc-900">{name}</span>
        {sub && <span className="block text-xs text-zinc-500">{sub}</span>}
      </span>
    </span>
  );
}
