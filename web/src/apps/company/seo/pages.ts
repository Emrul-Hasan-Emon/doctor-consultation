/* Every page of the website, by its English address. */
export const PAGE_PATHS = {
  home: "/",
  forDoctors: "/for-doctors",
  forPatients: "/for-patients",
  services: "/services",
  about: "/about",
  contact: "/contact",
  faq: "/faq",
  privacy: "/privacy",
  terms: "/terms",
} as const;

export type PageKey = keyof typeof PAGE_PATHS;
