import Image from "next/image";
import { getWords } from "@/apps/company/content";
import { localePath, type Lang } from "@/apps/company/content/language";
import appointments from "@/apps/company/images/for-doctors/appointments.png";
import dashboard from "@/apps/company/images/for-doctors/dashboard.png";
import patients from "@/apps/company/images/for-doctors/patients.png";
import prescribe from "@/apps/company/images/for-doctors/prescribe.png";
import preview from "@/apps/company/images/for-doctors/preview.png";
import schedule from "@/apps/company/images/for-doctors/schedule.png";
import staff from "@/apps/company/images/for-doctors/staff.png";
import { LinkButton } from "@/apps/company/ui/link-button";
import {
  CtaBand,
  FeatureRow,
  PageHero,
  Section,
  Steps,
} from "@/apps/company/ui/sections";
import { formatNumber } from "@/apps/company/content/language";

export function ForDoctorsView({ lang }: { lang: Lang }) {
  const { forDoctors, frame, nav } = getWords(lang);
  const { features } = forDoctors;
  const rows = [
    { image: dashboard, ...features.dashboard },
    { image: schedule, ...features.schedule },
    { image: appointments, ...features.appointments },
    { image: patients, ...features.patients },
    { image: prescribe, ...features.prescribe },
    { image: preview, ...features.preview },
    { image: staff, ...features.staff },
  ];
  return (
    <>
      <PageHero
        eyebrow={nav.forDoctors}
        title={forDoctors.title}
        text={forDoctors.text}
      >
        <LinkButton href={localePath(lang, "/contact")}>
          {frame.demo}
        </LinkButton>
        <p className="w-full text-sm text-zinc-400">
          {forDoctors.sample}{" "}
          <span className="lg:hidden">{forDoctors.tap}</span>
        </p>
      </PageHero>
      {rows.map(({ image, alt, ...row }, index) => (
        <FeatureRow
          key={row.title}
          {...row}
          number={formatNumber(lang, index + 1).padStart(
            2,
            lang === "bn" ? "০" : "0",
          )}
          flip={index % 2 === 1}
          tone={index % 2 === 1 ? "white" : "light"}
        >
          {/* Small on a phone: a tap opens it where it can be zoomed. */}
          <a
            href={image.src}
            target="_blank"
            rel="noopener"
            aria-label={`${forDoctors.enlarge}: ${alt}`}
            className="block focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-400"
          >
            <Image
              src={image}
              alt={alt}
              sizes="(min-width: 1024px) 720px, 100vw"
              loading={index === 0 ? "eager" : "lazy"}
              className="h-auto w-full"
            />
          </a>
        </FeatureRow>
      ))}
      <Section tone="dark" title={forDoctors.start.title}>
        <Steps lang={lang} items={forDoctors.start.items} />
      </Section>
      <CtaBand lang={lang} />
    </>
  );
}
