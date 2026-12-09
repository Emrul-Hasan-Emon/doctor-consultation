import Link from "next/link";
import { getWords } from "@/apps/company/content";
import { getCompany, partner } from "@/apps/company/content/company";
import type { Lang } from "@/apps/company/content/language";
import { Brand } from "@/apps/company/layout/brand";
import { footerLinks, legalLinks } from "@/apps/company/layout/links";
import { Backdrop } from "@/apps/company/ui/backdrop";
import { ContactList } from "@/apps/company/ui/contact-list";
import { Container } from "@/apps/company/ui/container";
import { Text } from "@/apps/company/ui/text";

function LinkColumn({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <h2 className="text-xs font-semibold tracking-[0.2em] text-gold-300 uppercase">
        {title}
      </h2>
      <ul className="mt-4 text-sm">
        {links.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              className="inline-block min-w-6 py-1.5 text-zinc-300 transition hover:translate-x-0.5 hover:text-white"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter({ lang }: { lang: Lang }) {
  const { tagline, nav, frame } = getWords(lang);
  return (
    <footer
      data-tone="dark"
      className="relative isolate overflow-hidden bg-ink-900 text-white"
    >
      <Backdrop calm />
      <Container className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Brand lang={lang} />
          <p className="mt-5 max-w-sm text-zinc-300">{tagline}</p>
        </div>
        <LinkColumn title={frame.explore} links={footerLinks(lang, nav)} />
        <LinkColumn title={frame.legal} links={legalLinks(lang, nav)} />
        <div>
          <h2 className="text-xs font-semibold tracking-[0.2em] text-gold-300 uppercase">
            {frame.contact}
          </h2>
          <div className="mt-4">
            <ContactList lang={lang} dark />
          </div>
        </div>
      </Container>
      <div className="border-t border-white/10 py-6 text-sm text-zinc-400">
        <Container className="flex flex-wrap items-center justify-between gap-2">
          <span>
            © <Text value={getCompany(lang).name} />
          </span>
          <span>
            {frame.partner}:{" "}
            <a
              href={partner.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-zinc-200 hover:text-white"
            >
              {partner.name}
            </a>
          </span>
        </Container>
      </div>
    </footer>
  );
}
