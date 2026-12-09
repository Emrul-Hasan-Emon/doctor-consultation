import { Mail, MapPin, Phone } from "lucide-react";
import { getWords } from "@/apps/company/content";
import { getCompany, partner } from "@/apps/company/content/company";
import { localePath, type Lang } from "@/apps/company/content/language";
import { LinkButton } from "@/apps/company/ui/link-button";
import { CtaBand, PageHero, Section } from "@/apps/company/ui/sections";
import { Text } from "@/apps/company/ui/text";

const CONTACT_LINK = "hover:text-teal-300";

export function AboutView({ lang }: { lang: Lang }) {
  const { about, nav } = getWords(lang);
  const company = getCompany(lang);
  const parts = [
    { title: about.whoTitle, value: company.about },
    { title: about.missionTitle, value: company.mission },
    { title: about.peopleTitle, value: company.people },
  ];
  return (
    <>
      <PageHero eyebrow={nav.about} title={about.title} text={about.text} />
      <Section>
        <div className="grid gap-5 lg:grid-cols-3">
          {parts.map(({ title, value }) => (
            <div
              key={title}
              className="reveal rounded-3xl border border-zinc-200/80 bg-white p-8 shadow-card"
            >
              <h2 className="text-xl font-semibold text-zinc-900">{title}</h2>
              <p className="mt-4 leading-relaxed text-zinc-600">
                <Text value={value} />
              </p>
            </div>
          ))}
        </div>
      </Section>
      <Section tone="white" title={about.makeTitle} text={about.make}>
        <LinkButton href={localePath(lang, "/services")} variant="outline">
          {about.services}
        </LinkButton>
      </Section>
      <Section tone="dark" title={about.partnerTitle} text={about.partnerText}>
        <div className="max-w-xl rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur">
          <h3 className="text-2xl font-bold">
            <a
              href={partner.url}
              target="_blank"
              rel="noopener noreferrer"
              className={CONTACT_LINK}
            >
              {partner.name}
            </a>
          </h3>
          <ul className="mt-5 space-y-3 text-zinc-300">
            <li className="flex gap-3">
              <Phone
                className="mt-0.5 size-4 shrink-0 text-teal-300"
                aria-hidden
              />
              <a href={`tel:${partner.phone}`} className={CONTACT_LINK}>
                {partner.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <Mail
                className="mt-0.5 size-4 shrink-0 text-teal-300"
                aria-hidden
              />
              <a
                href={`mailto:${partner.email}`}
                className={`min-w-0 break-words ${CONTACT_LINK}`}
              >
                {partner.email}
              </a>
            </li>
            <li className="flex gap-3">
              <MapPin
                className="mt-0.5 size-4 shrink-0 text-teal-300"
                aria-hidden
              />
              <span>{partner.address[lang]}</span>
            </li>
          </ul>
        </div>
      </Section>
      <CtaBand lang={lang} />
    </>
  );
}
