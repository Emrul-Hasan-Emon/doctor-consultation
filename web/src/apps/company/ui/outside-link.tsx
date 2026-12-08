import { isPlaceholder } from "@/apps/company/content/company";
import { Text } from "@/apps/company/ui/text";

/** A link to another website; only highlighted text until the address is real. */
export function OutsideLink({ url, label }: { url: string; label: string }) {
  if (isPlaceholder(url)) return <Text value={url} />;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="font-semibold text-teal-700 hover:underline"
    >
      {label}
    </a>
  );
}
