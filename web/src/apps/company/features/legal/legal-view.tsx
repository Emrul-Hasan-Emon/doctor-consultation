import { getWords } from "@/apps/company/content";
import { getCompany, isPlaceholder } from "@/apps/company/content/company";
import type { LegalSection } from "@/apps/company/content/en-legal";
import type { Lang } from "@/apps/company/content/language";
import { ContactList } from "@/apps/company/ui/contact-list";
import { Container } from "@/apps/company/ui/container";
import { PageHero } from "@/apps/company/ui/sections";
import { Text } from "@/apps/company/ui/text";

const HEADING = "text-xl font-bold text-zinc-900";

/** Privacy and Terms: headed sections of plain text. */
export function LegalView({
  lang,
  title,
  text,
  sections,
}: {
  lang: Lang;
  title: string;
  text: string;
  sections: LegalSection[];
}) {
  const { legal } = getWords(lang);
  const company = getCompany(lang);
  return (
    <>
      <PageHero title={title} text={text} />
      <Container className="py-16">
        <div className="max-w-3xl space-y-10 text-zinc-700">
          <div className="space-y-2">
            {isPlaceholder(company.legalDraft) && (
              <p>
                <Text value={company.legalDraft} />
              </p>
            )}
            <p className="text-sm text-zinc-500">
              {legal.effective} <Text value={company.legalDate} />
            </p>
          </div>
          {sections.map((section) => (
            <section key={section.title} className="space-y-3">
              <h2 className={HEADING}>{section.title}</h2>
              {section.points && (
                <ul className="list-disc space-y-2 pl-5">
                  {section.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              )}
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.value && (
                <p>
                  <Text value={company[section.value]} />
                </p>
              )}
            </section>
          ))}
          <section className="space-y-3">
            <h2 className={HEADING}>{legal.questions}</h2>
            <p>
              <Text value={company.name} />
            </p>
            <ContactList lang={lang} />
          </section>
        </div>
      </Container>
    </>
  );
}
