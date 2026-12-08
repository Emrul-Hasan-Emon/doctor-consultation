import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { getWords } from "@/apps/company/content";
import { getCompany } from "@/apps/company/content/company";
import type { Lang } from "@/apps/company/content/language";
import { CtaBand, PageHero, Section } from "@/apps/company/ui/sections";
import { Text } from "@/apps/company/ui/text";

/** Questions that open on a tap, without any script. */
function Questions({ items }: { items: { q: string; a: ReactNode }[] }) {
  return (
    <div className="max-w-3xl divide-y divide-zinc-200/80 overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-card">
      {items.map(({ q, a }) => (
        <details key={q} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-6 font-semibold text-zinc-900 transition hover:bg-zinc-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-600 [&::-webkit-details-marker]:hidden">
            {q}
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-700">
              <ChevronDown
                className="size-4 transition group-open:rotate-180"
                aria-hidden
              />
            </span>
          </summary>
          <p className="px-6 pb-6 leading-relaxed text-zinc-600">{a}</p>
        </details>
      ))}
    </div>
  );
}

export function FaqView({ lang }: { lang: Lang }) {
  const { faq, nav } = getWords(lang);
  const company = getCompany(lang);
  // The answers that are the company's own are placeholders until given.
  const doctors = [
    ...faq.doctors.map(({ q, a }) => ({ q, a: a as ReactNode })),
    { q: faq.price, a: <Text value={company.pricing} /> },
  ];
  const patients = [
    { q: faq.book, a: <Text value={company.howToBook} /> },
    ...faq.patients.map(({ q, a }) => ({ q, a: a as ReactNode })),
  ];
  return (
    <>
      <PageHero eyebrow={nav.faq} title={faq.title} text={faq.text} />
      <Section title={faq.doctorsTitle}>
        <Questions items={doctors} />
      </Section>
      <Section title={faq.patientsTitle} tone="white">
        <Questions items={patients} />
      </Section>
      <CtaBand lang={lang} />
    </>
  );
}
