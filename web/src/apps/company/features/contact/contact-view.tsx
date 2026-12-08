import type { ReactNode } from "react";
import { Mail, Phone } from "lucide-react";
import { getWords } from "@/apps/company/content";
import { getCompany, isPlaceholder } from "@/apps/company/content/company";
import type { Lang } from "@/apps/company/content/language";
import { ContactList } from "@/apps/company/ui/contact-list";
import { CheckList, PageHero, Section } from "@/apps/company/ui/sections";
import { OutsideLink } from "@/apps/company/ui/outside-link";

const ACTION =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600";

function Box({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="reveal rounded-3xl border border-zinc-200/80 bg-white p-7 shadow-card sm:p-9">
      <h2 className="text-2xl font-bold text-zinc-900">{title}</h2>
      <div className="mt-6 space-y-6">{children}</div>
    </div>
  );
}

export function ContactView({ lang }: { lang: Lang }) {
  const { contact, nav } = getWords(lang);
  const company = getCompany(lang);
  // A button for a number or address that is not real yet would do nothing.
  const phone = !isPlaceholder(company.phone);
  const email = !isPlaceholder(company.email);
  return (
    <>
      <PageHero
        eyebrow={nav.contact}
        title={contact.title}
        text={contact.text}
      />
      <Section>
        <div className="grid gap-5 lg:grid-cols-2">
          <Box title={contact.reachTitle}>
            <ContactList lang={lang} />
            <p className="text-sm">
              <OutsideLink url={company.mapUrl} label={contact.map} />
            </p>
            <p className="text-sm">
              <OutsideLink url={company.socialUrl} label={contact.social} />
            </p>
          </Box>
          <Box title={contact.demoTitle}>
            <p className="text-zinc-600">{contact.demoText}</p>
            <CheckList items={contact.demoItems} />
            {(phone || email) && (
              <div className="flex flex-wrap gap-3">
                {phone && (
                  <a
                    href={`tel:${company.phone.replace(/\s/g, "")}`}
                    className={`${ACTION} bg-ink-900 text-white shadow-md shadow-ink-900/20 hover:bg-ink-700`}
                  >
                    <Phone className="size-4" aria-hidden />
                    {contact.call}
                  </a>
                )}
                {email && (
                  <a
                    href={`mailto:${company.email}?subject=${encodeURIComponent(contact.subject)}`}
                    className={`${ACTION} border border-zinc-300 text-zinc-900 hover:bg-zinc-50`}
                  >
                    <Mail className="size-4" aria-hidden />
                    {contact.email}
                  </a>
                )}
              </div>
            )}
          </Box>
        </div>
      </Section>
    </>
  );
}
