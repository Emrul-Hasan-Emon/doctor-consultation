/**
 * Who the website belongs to. Anything in [square brackets] is a placeholder:
 * it is highlighted on the page and must be replaced before the site goes live.
 */
import type { Lang } from "@/apps/company/content/language";

/** The same in both languages. */
const shared = {
  name: "FalahCare",
  phone: "+8801625054331",
  email: "emonemrulhasan35@gmail.com",
  mapUrl: "[Map link]",
  socialUrl: "[Social page link]",
  // Remove only after a qualified person has read Privacy and Terms.
  legalDraft: "[Draft: not yet reviewed by a qualified person]",
};

/** The company that builds and runs the technology behind the website. */
export const partner = {
  name: "AlgoTent",
  url: "https://algotent.com/",
  email: "emonemrulhasan35@gmail.com",
  phone: "+8801625054331",
  address: {
    en: "Mirpur - 12, Dhaka, Bangladesh",
    bn: "মিরপুর - ১২, ঢাকা, বাংলাদেশ",
  },
};

/** Written once for each language. */
const english = {
  address: "Mirpur - 12, Dhaka, Bangladesh",
  hours: "[Opening hours]",
  about: "[One or two sentences about the company]",
  howToBook: "[How patients book: by phone, by visiting, or both]",
  whatToBring: "[What patients should bring]",
  mission: "[What the company wants to achieve]",
  people: "[Who runs the company]",
  pricing: "[Price, or how pricing works]",
  retention: "[How long records are kept]",
  dataLocation: "[Where the information is stored, and by which provider]",
  endingTerms:
    "[How either side can end the service, and what happens to records]",
  law: "[Which country's law applies]",
  legalDate: "[Date these texts take effect]",
};

const bangla: typeof english = {
  address: "মিরপুর - ১২, ঢাকা, বাংলাদেশ",
  hours: "[Opening hours, in Bangla]",
  about: "[One or two sentences about the company, in Bangla]",
  howToBook: "[How patients book, in Bangla]",
  whatToBring: "[What patients should bring, in Bangla]",
  mission: "[What the company wants to achieve, in Bangla]",
  people: "[Who runs the company, in Bangla]",
  pricing: "[Price, or how pricing works, in Bangla]",
  retention: "[How long records are kept, in Bangla]",
  dataLocation: "[Where the information is stored, in Bangla]",
  endingTerms: "[How the service can be ended, in Bangla]",
  law: "[Which country's law applies, in Bangla]",
  legalDate: "[Date these texts take effect, in Bangla]",
};

export type CompanyText = keyof typeof english;

export const getCompany = (lang: Lang) => ({
  ...shared,
  ...(lang === "bn" ? bangla : english),
});

export const isPlaceholder = (value: string) => value.startsWith("[");
