import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Check, type LucideIcon } from "lucide-react";
import { getWords } from "@/apps/company/content";
import {
  formatNumber,
  localePath,
  type Lang,
} from "@/apps/company/content/language";
import { Backdrop } from "@/apps/company/ui/backdrop";
import { BrowserFrame } from "@/apps/company/ui/browser-frame";
import { Container } from "@/apps/company/ui/container";
import { LinkButton } from "@/apps/company/ui/link-button";
import { cn } from "@/shared/lib/cn";

/*
 * The shared building blocks of every page of the website. A dark section
 * sets data-tone="dark"; the blocks inside restyle themselves with `in-`
 * variants, so one block serves both backgrounds.
 */

type Tone = "light" | "white" | "dark";

const TONE: Record<Tone, string> = {
  light: "bg-zinc-50",
  white: "border-y border-zinc-200/70 bg-white",
  dark: "relative isolate overflow-hidden bg-ink-900 text-white",
};

/** A small gold label above a heading. */
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.22em] sm:text-[13px] text-gold-500 uppercase in-data-[tone=dark]:text-gold-300">
      <span aria-hidden className="h-px w-6 bg-current" />
      {children}
    </p>
  );
}

export function Section({
  title,
  text,
  eyebrow,
  tone = "light",
  center,
  children,
}: {
  title?: string;
  text?: string;
  eyebrow?: string;
  tone?: Tone;
  center?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      data-tone={tone === "dark" ? "dark" : undefined}
      className={cn("py-16 sm:py-24", TONE[tone])}
    >
      {tone === "dark" && <Backdrop calm />}
      <Container>
        {(title || text) && (
          <div className={cn("max-w-3xl", center && "mx-auto text-center")}>
            {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
            {title && (
              <h2 className="font-display mt-4 text-3xl text-balance text-zinc-900 in-data-[tone=dark]:text-white sm:text-4xl lg:text-5xl">
                {title}
              </h2>
            )}
            {text && (
              <p className="mt-5 text-lg leading-relaxed text-zinc-600 in-data-[tone=dark]:text-zinc-300">
                {text}
              </p>
            )}
          </div>
        )}
        <div className={cn((title || text) && "mt-12")}>{children}</div>
      </Container>
    </section>
  );
}

/** The top of a page: its one heading, a sentence and optional buttons. */
export function PageHero({
  eyebrow,
  title,
  text,
  children,
}: {
  eyebrow?: string;
  title: string;
  text: string;
  children?: ReactNode;
}) {
  return (
    <div
      data-tone="dark"
      className="relative isolate overflow-hidden bg-ink-900 py-20 text-white sm:py-28"
    >
      <Backdrop />
      <Container>
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h1 className="font-display mt-5 max-w-4xl text-4xl text-balance sm:text-5xl lg:text-6xl">
          <span className="text-shine">{title}</span>
        </h1>
        <p className="mt-7 max-w-2xl text-lg leading-relaxed text-zinc-300">
          {text}
        </p>
        {children && (
          <div className="mt-10 flex flex-wrap items-center gap-3">
            {children}
          </div>
        )}
      </Container>
    </div>
  );
}

export function CardGrid({
  columns = 3,
  children,
}: {
  columns?: 2 | 3;
  children: ReactNode;
}) {
  return (
    <ul
      className={cn(
        "grid gap-5 sm:grid-cols-2",
        columns === 3 && "lg:grid-cols-3",
      )}
    >
      {children}
    </ul>
  );
}

/** Numbered steps joined by a line, in the order they happen. */
export function Steps({
  lang,
  items,
}: {
  lang: Lang;
  items: { title: string; text: string }[];
}) {
  return (
    <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
      {items.map(({ title, text }, index) => (
        <li key={title} className="reveal relative">
          {index < items.length - 1 && (
            <span
              aria-hidden
              className="absolute top-6 left-16 hidden h-px w-[calc(100%-3rem)] bg-linear-to-r from-teal-400/60 to-transparent lg:block"
            />
          )}
          <span
            aria-hidden
            className="flex size-12 items-center justify-center rounded-2xl bg-linear-to-br from-teal-300 to-emerald-500 text-lg font-bold text-ink-900 shadow-lg shadow-teal-500/25"
          >
            {formatNumber(lang, index + 1)}
          </span>
          <h3 className="mt-5 text-xl font-semibold text-zinc-900 in-data-[tone=dark]:text-white">
            {title}
          </h3>
          <p className="mt-2 text-base leading-relaxed text-zinc-600 in-data-[tone=dark]:text-zinc-300">
            {text}
          </p>
        </li>
      ))}
    </ol>
  );
}

export function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li
          key={item}
          className="flex gap-3 text-zinc-700 in-data-[tone=dark]:text-zinc-200"
        >
          <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-800 in-data-[tone=dark]:bg-teal-400/20 in-data-[tone=dark]:text-teal-300">
            <Check className="size-3.5" strokeWidth={3} aria-hidden />
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
}

/** An icon on a small glowing tile. */
export function IconTile({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="flex size-12 items-center justify-center rounded-2xl bg-linear-to-br from-teal-50 to-teal-100 text-teal-700 ring-1 ring-teal-200/70 in-data-[tone=dark]:from-teal-400/20 in-data-[tone=dark]:to-emerald-400/10 in-data-[tone=dark]:text-teal-300 in-data-[tone=dark]:ring-teal-300/20">
      <Icon className="size-6" aria-hidden />
    </span>
  );
}

/** One item of a CardGrid. With an href the whole card is a link. */
export function FeatureCard({
  icon,
  title,
  text,
  href,
  more,
  className,
  children,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  href?: string;
  /** The words under a card that is a link. */
  more?: string;
  className?: string;
  children?: ReactNode;
}) {
  const box = cn(
    "group relative block h-full overflow-hidden rounded-3xl border border-zinc-200/80 bg-white p-7 shadow-card transition duration-300",
    "in-data-[tone=dark]:border-white/10 in-data-[tone=dark]:bg-white/5 in-data-[tone=dark]:shadow-none in-data-[tone=dark]:backdrop-blur",
    "hover:-translate-y-1 hover:border-teal-300 hover:shadow-lift in-data-[tone=dark]:hover:border-teal-300/40 in-data-[tone=dark]:hover:bg-white/8",
  );
  const body = (
    <>
      <span
        aria-hidden
        className="pointer-events-none absolute -top-16 -right-16 size-44 rounded-full bg-teal-400/0 blur-3xl transition duration-500 group-hover:bg-teal-400/20"
      />
      <IconTile icon={icon} />
      <h3 className="mt-5 text-xl font-semibold text-zinc-900 in-data-[tone=dark]:text-white">
        {title}
      </h3>
      <p className="mt-2 text-base leading-relaxed text-zinc-600 in-data-[tone=dark]:text-zinc-300">
        {text}
      </p>
      {children}
      {href && (
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 in-data-[tone=dark]:text-teal-300">
          {more}
          <ArrowRight
            className="size-4 transition group-hover:translate-x-1"
            aria-hidden
          />
        </span>
      )}
    </>
  );
  return (
    <li className={cn("reveal", className)}>
      {href ? (
        <Link href={href} className={box}>
          {body}
        </Link>
      ) : (
        <div className={box}>{body}</div>
      )}
    </li>
  );
}

/** One feature: what it does on one side, a picture of it on the other. */
export function FeatureRow({
  number,
  title,
  text,
  points,
  flip,
  tone,
  children,
}: {
  /** "01", "02": where this feature is in the list. */
  number: string;
  title: string;
  text: string;
  points: string[];
  /** Puts the picture on the left on wide screens. */
  flip?: boolean;
  tone?: Tone;
  children: ReactNode;
}) {
  return (
    <section
      data-tone={tone === "dark" ? "dark" : undefined}
      className={cn("py-16 sm:py-24", TONE[tone ?? "light"])}
    >
      {tone === "dark" && <Backdrop calm />}
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-5 lg:gap-16">
          <div className={cn("lg:col-span-2", flip && "lg:order-2")}>
            <span className="font-display text-5xl text-teal-600/30 tabular-nums in-data-[tone=dark]:text-teal-300/30">
              {number}
            </span>
            <h2 className="font-display mt-2 text-3xl text-balance text-zinc-900 in-data-[tone=dark]:text-white sm:text-4xl">
              {title}
            </h2>
            <p className="mt-4 text-lg text-zinc-600 in-data-[tone=dark]:text-zinc-300">
              {text}
            </p>
            <div className="mt-7">
              <CheckList items={points} />
            </div>
          </div>
          <div className="reveal lg:col-span-3">
            <BrowserFrame>{children}</BrowserFrame>
          </div>
        </div>
      </Container>
    </section>
  );
}

/** The closing invitation at the bottom of a page. */
export function CtaBand({ lang }: { lang: Lang }) {
  const { cta, frame, nav } = getWords(lang);
  return (
    <section className="bg-zinc-50 py-16 sm:py-24">
      <Container>
        <div
          data-tone="dark"
          className="relative isolate overflow-hidden rounded-[2rem] bg-ink-900 px-6 py-14 text-center text-white shadow-pop sm:px-16 sm:py-20"
        >
          <Backdrop />
          <h2 className="font-display mx-auto max-w-3xl text-3xl text-balance sm:text-4xl lg:text-5xl">
            <span className="text-shine">{cta.title}</span>
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-zinc-300">
            {cta.text}
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <LinkButton href={localePath(lang, "/contact")}>
              {frame.demo}
            </LinkButton>
            <LinkButton href={localePath(lang, "/services")} variant="glass">
              {nav.services}
            </LinkButton>
          </div>
        </div>
      </Container>
    </section>
  );
}
