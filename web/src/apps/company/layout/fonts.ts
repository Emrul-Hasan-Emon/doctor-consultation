import { Inter, Noto_Sans_Bengali } from "next/font/google";

/*
 * The website's own type: one clean sans for headlines and text, with a Bangla match. The portals keep their own font.
 */
const sans = Inter({
  variable: "--font-site-sans",
  subsets: ["latin"],
  display: "swap",
});

const bengaliSans = Noto_Sans_Bengali({
  variable: "--font-site-bn",
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/** Class names that make the font variables available below them. */
export const siteFonts = [sans.variable, bengaliSans.variable].join(" ");
