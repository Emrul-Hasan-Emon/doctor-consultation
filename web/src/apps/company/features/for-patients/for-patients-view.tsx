import type { ReactNode } from "react";
import { Siren } from "lucide-react";
import { getWords } from "@/apps/company/content";
import { getCompany } from "@/apps/company/content/company";
import type { Lang } from "@/apps/company/content/language";
import { ContactList } from "@/apps/company/ui/contact-list";
import { Container } from "@/apps/company/ui/container";
import { PageHero, Section, Steps } from "@/apps/company/ui/sections";
import { Text } from "@/apps/company/ui/text";

function Box({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="reveal rounded-3xl border border-zinc-200/80 bg-zinc-50 p-7">
      <h2 className="text-xl font-semibold text-zinc-900">{title}</h2>
      <div className="mt-4 space-y-4 leading-relaxed text-zinc-600">
        {children}
      </div>
    </div>
  );
}

export function ForPatientsView({ lang }: { lang: Lang }) {
  const { forPatients, nav } = getWords(lang);
  const company = getCompany(lang);
  return (
    <>
      <PageHero
        eyebrow={nav.forPatients}
        title={forPatients.title}
        text={forPatients.text}
      />
      <Section title={forPatients.stepsTitle}>
        <Steps lang={lang} items={forPatients.steps} />
      </Section>
      <Section tone="white">
        <div className="grid gap-4 sm:grid-cols-2">
          <Box title={forPatients.contactTitle}>
            <p>
              <Text value={company.howToBook} />
            </p>
            <ContactList lang={lang} />
          </Box>
          <Box title={forPatients.bringTitle}>
            <p>
              <Text value={company.whatToBring} />
            </p>
          </Box>
          <Box title={forPatients.changeTitle}>
            <p>{forPatients.change}</p>
          </Box>
          <Box title={forPatients.feeTitle}>
            <p>{forPatients.fee}</p>
          </Box>
        </div>
      </Section>
      <Container className="py-16">
        <div className="flex gap-4 rounded-3xl border border-red-200 bg-red-50 p-7 text-red-900">
          <Siren className="size-6 shrink-0" aria-hidden />
          <div>
            <h2 className="font-bold">{forPatients.emergencyTitle}</h2>
            <p className="mt-1">{forPatients.emergency}</p>
          </div>
        </div>
      </Container>
    </>
  );
}
