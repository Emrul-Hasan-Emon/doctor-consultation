import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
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

/** Bento layout of the seven services: some cards are wider. */
const SPANS = [
  "md:col-span-4",
  "md:col-span-2",
  "md:col-span-2",
  "md:col-span-2",
  "md:col-span-2",
  "md:col-span-3",
  "md:col-span-3",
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
        className="relative isolate overflow-hidden bg-ink-900 pt-16 text-white sm:pt-24"
      >
        <Backdrop />
        <Container className="grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="text-center lg:col-span-6 lg:text-left">
            <p className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm font-medium text-teal-100 backdrop-blur">
              <span
                aria-hidden
                className="size-1.5 shrink-0 rounded-full bg-teal-300 shadow-[0_0_10px] shadow-teal-300"
              />
              <span className="min-w-0">{tagline}</span>
            </p>
            <h1 className="font-display mt-7 text-4xl text-balance sm:text-5xl lg:text-6xl">
              <span className="text-shine">{home.title}</span>
            </h1>
            <p className="mx-auto mt-7 max-w-xl text-lg leading-relaxed text-zinc-300 lg:mx-0">
              {home.text}
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <LinkButton href={localePath(lang, "/contact")}>
                {frame.demo}
              </LinkButton>
              <LinkButton
                href={localePath(lang, "/for-doctors")}
                variant="glass"
              >
                {nav.forDoctors}
              </LinkButton>
            </div>
          </div>
          <div className="lg:col-span-6">
            {/* The picture is cut off at the bottom and fades into the page. */}
            <div className="max-h-80 overflow-hidden mask-[linear-gradient(to_bottom,#000_60%,transparent)] sm:max-h-112 lg:-mr-28 lg:max-h-128">
              <BrowserFrame className="animate-float">
                <Image
                  src={dashboard}
                  alt=""
                  priority
                  sizes="(min-width: 1024px) 720px, 100vw"
                  className="h-auto w-full"
                />
              </BrowserFrame>
            </div>
          </div>
        </Container>
        <Container>
          <ul className="grid gap-x-6 gap-y-3 border-t border-white/10 py-8 text-sm font-medium text-zinc-300 sm:grid-cols-2 lg:grid-cols-4">
            {home.highlights.map((point) => (
              <li key={point} className="flex items-center gap-2.5">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-teal-400/20 text-teal-300">
                  <Check className="size-3.5" strokeWidth={3} aria-hidden />
                </span>
                {point}
              </li>
            ))}
          </ul>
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
