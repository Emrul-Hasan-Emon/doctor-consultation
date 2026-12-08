import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { getCompany, isPlaceholder } from "@/apps/company/content/company";
import type { Lang } from "@/apps/company/content/language";
import { Text } from "@/apps/company/ui/text";
import { cn } from "@/shared/lib/cn";

/** Phone, email, address and hours; the first two can be tapped. */
export function ContactList({ lang, dark }: { lang: Lang; dark?: boolean }) {
  const company = getCompany(lang);
  const contacts = [
    {
      icon: Phone,
      value: company.phone,
      href: `tel:${company.phone.replace(/\s/g, "")}`,
    },
    { icon: Mail, value: company.email, href: `mailto:${company.email}` },
    { icon: MapPin, value: company.address },
    { icon: Clock, value: company.hours },
  ];
  return (
    <ul
      className={cn(
        "space-y-3 text-sm",
        dark ? "text-zinc-300" : "text-zinc-600",
      )}
    >
      {contacts.map(({ icon: Icon, value, href }) => (
        <li key={value} className="flex gap-3">
          <span
            className={cn(
              "flex size-7 shrink-0 items-center justify-center rounded-full",
              dark ? "bg-white/10 text-teal-300" : "bg-teal-50 text-teal-700",
            )}
          >
            <Icon className="size-3.5" aria-hidden />
          </span>
          <span className="min-w-0 self-center break-words">
            {href && !isPlaceholder(value) ? (
              <a
                href={href}
                className={dark ? "hover:text-white" : "hover:text-teal-700"}
              >
                {value}
              </a>
            ) : (
              <Text value={value} />
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}
