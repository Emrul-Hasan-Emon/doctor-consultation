import type { MetadataRoute } from "next";
import { IS_PUBLIC_SITE, SITE_URL } from "@/apps/company/seo/site-url";

/** What search engines may read: the website, never the portals. */
export function robotRules(): MetadataRoute.Robots {
  if (!IS_PUBLIC_SITE) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/doctor", "/patient", "/print"],
    },
    sitemap: new URL("/sitemap.xml", SITE_URL).toString(),
  };
}
