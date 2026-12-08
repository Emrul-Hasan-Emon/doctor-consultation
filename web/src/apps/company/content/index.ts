import type { Metadata } from "next";
import { words as bn } from "@/apps/company/content/bn";
import {
  privacy as privacyBn,
  terms as termsBn,
} from "@/apps/company/content/bn-legal";
import { getCompany } from "@/apps/company/content/company";
import { words as en } from "@/apps/company/content/en";
import {
  privacy as privacyEn,
  terms as termsEn,
} from "@/apps/company/content/en-legal";
import { localePath, type Lang } from "@/apps/company/content/language";
import { PAGE_PATHS, type PageKey } from "@/apps/company/seo/pages";
import { SHARE_IMAGE } from "@/apps/company/seo/share-image";
import { SITE_URL } from "@/apps/company/seo/site-url";

export type Words = typeof en;

export const getWords = (lang: Lang): Words => (lang === "bn" ? bn : en);

export const getLegal = (lang: Lang) =>
  lang === "bn"
    ? { privacy: privacyBn, terms: termsBn }
    : { privacy: privacyEn, terms: termsEn };

/** Where a page is, and where it is in each language. */
function addresses(lang: Lang, path: string) {
  return {
    canonical: localePath(lang, path),
    languages: {
      en: localePath("en", path),
      bn: localePath("bn", path),
      "x-default": localePath("en", path),
    },
  };
}

/** What search engines and shared links show for one page. */
export function pageMetadata(lang: Lang, key: PageKey): Metadata {
  const { name } = getCompany(lang);
  const words = getWords(lang);
  // The home page is titled with the company's name alone.
  const title = key === "home" ? undefined : words[key].title;
  const description = key === "home" ? words.tagline : words[key].text;
  const alternates = addresses(lang, PAGE_PATHS[key]);
  return {
    ...(title && { title }),
    description,
    alternates,
    openGraph: {
      type: "website",
      siteName: name,
      locale: lang === "bn" ? "bn_BD" : "en_US",
      url: alternates.canonical,
      title: title ? `${title} · ${name}` : name,
      description,
      images: SHARE_IMAGE,
    },
    twitter: { card: "summary_large_image" },
  };
}

/** What every page of one language shares. */
export function siteMetadata(lang: Lang): Metadata {
  const { name } = getCompany(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: name, template: `%s · ${name}` },
    description: getWords(lang).tagline,
  };
}
