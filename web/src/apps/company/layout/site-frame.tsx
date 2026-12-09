import type { ReactNode } from "react";
import { getWords } from "@/apps/company/content";
import type { Lang } from "@/apps/company/content/language";
import { SiteFooter } from "@/apps/company/layout/site-footer";
import { siteFonts } from "@/apps/company/layout/fonts";
import { SiteHeader } from "@/apps/company/layout/site-header";

/** Header, content and footer: every page of the website sits in this. */
export function SiteFrame({
  lang,
  children,
}: {
  lang: Lang;
  children: ReactNode;
}) {
  const { nav, frame } = getWords(lang);
  return (
    // The page as a whole is declared English; this marks the real language.
    <div
      lang={lang}
      data-site="company"
      className={`${siteFonts} flex flex-1 flex-col`}
    >
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-40 focus:rounded-full focus:bg-ink-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        {frame.skip}
      </a>
      <SiteHeader lang={lang} nav={nav} frame={frame} />
      <main id="content" className="flex-1">
        {children}
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
