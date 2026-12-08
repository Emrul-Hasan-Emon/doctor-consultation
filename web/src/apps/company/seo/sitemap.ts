import type { MetadataRoute } from "next";
import { localePath } from "@/apps/company/content/language";
import { PAGE_PATHS } from "@/apps/company/seo/pages";
import { SITE_URL } from "@/apps/company/seo/site-url";

const full = (path: string) => new URL(path, SITE_URL).toString();

/** Both languages of every page, each naming the other. */
export function siteMap(): MetadataRoute.Sitemap {
  return Object.values(PAGE_PATHS).flatMap((path) => {
    const languages = {
      en: full(localePath("en", path)),
      bn: full(localePath("bn", path)),
    };
    return Object.values(languages).map((url) => ({
      url,
      alternates: { languages },
    }));
  });
}
