/*
 * The company website lives under "/company": English at "/company", Bangla
 * under "/company/bn". The portals keep their own prefixes beside it.
 */

export type Lang = "en" | "bn";

/** Where the whole website sits. */
export const SITE_ROOT = "/company";

/** The address of a website page in a language. Not for portal addresses. */
export function localePath(lang: Lang, path: string) {
  const base = lang === "bn" ? `${SITE_ROOT}/bn` : SITE_ROOT;
  return path === "/" ? base : `${base}${path}`;
}

/** The page's own path, without the site root or the language: "/about". */
export function pageOf(pathname: string) {
  let rest = pathname.startsWith(SITE_ROOT)
    ? pathname.slice(SITE_ROOT.length)
    : pathname;
  if (rest === "/bn" || rest.startsWith("/bn/")) rest = rest.slice(3);
  return rest || "/";
}

/** Whole numbers in the language's own digits. */
export const formatNumber = (lang: Lang, value: number) =>
  new Intl.NumberFormat(lang === "bn" ? "bn-BD" : "en").format(value);
