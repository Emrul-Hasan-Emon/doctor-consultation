import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  FileLock2,
  History,
  KeyRound,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from "lucide-react";
import { getWords } from "@/apps/company/content";
import { getCompany } from "@/apps/company/content/company";
import { localePath, type Lang } from "@/apps/company/content/language";
import { serviceList } from "@/apps/company/content/service-list";
import appointments from "@/apps/company/images/for-doctors/appointments.png";
import dashboard from "@/apps/company/images/for-doctors/dashboard.png";
import schedule from "@/apps/company/images/for-doctors/schedule.png";
import { Backdrop } from "@/apps/company/ui/backdrop";
import { BrowserFrame } from "@/apps/company/ui/browser-frame";
import { Container } from "@/apps/company/ui/container";
import { LinkButton } from "@/apps/company/ui/link-button";
import {
  CardGrid,
  CtaBand,
  FeatureCard,
  IconTile,
  Section,
  Steps,
} from "@/apps/company/ui/sections";
import { Text } from "@/apps/company/ui/text";
import { cn } from "@/shared/lib/cn";

/** The four reasons to trust it, each with its own icon. */
const TRUST_ICONS = [ShieldCheck, KeyRound, FileLock2, History];

/** Bento layout of the six services: some cards are wider. */
const SPANS = [
  "md:col-span-4",
  "md:col-span-2",
  "md:col-span-2",
  "md:col-span-2",
  "md:col-span-2",
  "md:col-span-6 lg:col-span-6",
];

function MoreLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="group mt-10 inline-flex items-center gap-2 font-semibold text-teal-700 hover:text-teal-800"
    >
      {label}
      <ArrowRight
        className="size-4 transition group-hover:translate-x-1"
        aria-hidden
      />
    </Link>
  );
}

export function HomeView({ lang }: { lang: Lang }) {
  const { home, nav, frame, tagline } = getWords(lang);
  const company = getCompany(lang);
  const services = serviceList(lang);
  return (
    <>
      <section
        data-tone="dark"
        className="relative isolate overflow-hidden bg-ink-900 pt-20 text-white sm:pt-28"
      >
        <Backdrop />
        <Container className="text-center">
          <p className="mx-auto inline-flex max-w-full items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm font-medium text-teal-100 backdrop-blur">
            <span
              aria-hidden
              className="size-1.5 shrink-0 rounded-full bg-teal-300 shadow-[0_0_10px] shadow-teal-300"
            />
            <span className="min-w-0">{tagline}</span>
          </p>
          <h1 className="font-display mx-auto mt-8 max-w-5xl text-5xl text-balance sm:text-7xl lg:text-8xl">
            <span className="text-shine">{home.title}</span>
          </h1>
          <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-zinc-300 sm:text-xl">
            {home.text}
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <LinkButton href={localePath(lang, "/contact")}>
              {frame.demo}
            </LinkButton>
            <LinkButton href={localePath(lang, "/for-doctors")} variant="glass">
              {nav.forDoctors}
            </LinkButton>
          </div>
        </Container>
        <Container className="mt-16 sm:mt-20">
          {/* The picture is cut off at the bottom and fades into the page. */}
          <div className="mx-auto max-h-80 max-w-5xl overflow-hidden mask-[linear-gradient(to_bottom,#000_55%,transparent)] sm:max-h-136">
            <BrowserFrame className="animate-float">
              <Image
                src={dashboard}
                alt=""
                priority
                sizes="(min-width: 1024px) 1024px, 100vw"
                className="h-auto w-full"
              />
            </BrowserFrame>
          </div>
        </Container>
      </section>

      <Section title={home.audiences} center>
        <CardGrid columns={2}>
          <FeatureCard
            icon={Stethoscope}
            title={nav.forDoctors}
            text={home.doctors}
            href={localePath(lang, "/for-doctors")}
            more={home.more}
          />
          <FeatureCard
            icon={UserRound}
            title={nav.forPatients}
            text={home.patients}
            href={localePath(lang, "/for-patients")}
            more={home.more}
          />
        </CardGrid>
      </Section>

      <Section
        tone="white"
        eyebrow={nav.services}
        title={home.services.title}
        text={home.services.text}
      >
        <ul className="grid gap-5 md:grid-cols-6">
          {services.map(({ icon, title, text }, index) => (
            <FeatureCard
              key={title}
              icon={icon}
              title={title}
              text={text}
              className={SPANS[index]}
            />
          ))}
        </ul>
        <MoreLink
          href={localePath(lang, "/services")}
          label={home.services.all}
        />
      </Section>

      <Section tone="dark" eyebrow={nav.forDoctors} title={home.steps.title}>
        <Steps lang={lang} items={home.steps.items} />
        <div className="mt-16 grid gap-8 lg:grid-cols-2">
          {[schedule, appointments].map((image, index) => (
            <div
              key={index}
              className={cn("reveal", index === 1 && "lg:mt-12")}
            >
              <BrowserFrame>
                <Image
                  src={image}
                  alt=""
                  sizes="(min-width: 1024px) 560px, 100vw"
                  className="h-auto w-full"
                />
              </BrowserFrame>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="light" eyebrow={nav.about} title={home.trust.title}>
        <div className="grid gap-5 lg:grid-cols-3">
          <ul className="grid gap-5 sm:grid-cols-2 lg:col-span-2">
            {home.trust.points.map((point, index) => (
              <li
                key={point}
                className="reveal rounded-3xl border border-zinc-200/80 bg-white p-7 shadow-card"
              >
                <IconTile icon={TRUST_ICONS[index % TRUST_ICONS.length]} />
                <p className="mt-5 font-semibold text-zinc-900">{point}</p>
              </li>
            ))}
          </ul>
          <div
            data-tone="dark"
            className="reveal relative isolate overflow-hidden rounded-3xl bg-ink-900 p-8 text-white shadow-pop"
          >
            <Backdrop calm />
            <h3 className="text-2xl font-semibold">{home.trust.about}</h3>
            <p className="mt-4 text-zinc-300">
              <Text value={company.about} />
            </p>
            <Link
              href={localePath(lang, "/about")}
              className="group mt-8 inline-flex items-center gap-2 font-semibold text-teal-300 hover:text-teal-200"
            >
              {home.trust.aboutLink}
              <ArrowRight
                className="size-4 transition group-hover:translate-x-1"
                aria-hidden
              />
            </Link>
          </div>
        </div>
      </Section>

      <CtaBand lang={lang} />
    </>
  );
}
