import { localePath, type Lang } from "@/apps/company/content/language";
import type { Words } from "@/apps/company/content";

interface NavLink {
  href: string;
  label: string;
}

const link = (lang: Lang, path: string, label: string): NavLink => ({
  href: localePath(lang, path),
  label,
});

export const mainLinks = (lang: Lang, nav: Words["nav"]) => [
  link(lang, "/for-doctors", nav.forDoctors),
  link(lang, "/for-patients", nav.forPatients),
  link(lang, "/services", nav.services),
  link(lang, "/about", nav.about),
  link(lang, "/contact", nav.contact),
];

export const footerLinks = (lang: Lang, nav: Words["nav"]) => [
  link(lang, "/", nav.home),
  link(lang, "/for-doctors", nav.forDoctors),
  link(lang, "/for-patients", nav.forPatients),
  link(lang, "/services", nav.services),
  link(lang, "/about", nav.about),
  link(lang, "/faq", nav.faq),
];

export const legalLinks = (lang: Lang, nav: Words["nav"]) => [
  link(lang, "/privacy", nav.privacy),
  link(lang, "/terms", nav.terms),
];

// A plain URL to another portal: after a split it becomes a full address.
export const DOCTOR_SIGN_IN = "/doctor";
