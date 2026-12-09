import {
  Inter,
  Instrument_Serif,
  Noto_Sans_Bengali,
  Noto_Serif_Bengali,
} from "next/font/google";

/*
 * The website's own type: a refined serif for headlines, a clean sans for
 * everything else, each with a Bangla match. The portals keep their own font.
 */
const sans = Inter({
  variable: "--font-site-sans",
  subsets: ["latin"],
  display: "swap",
});

const display = Instrument_Serif({
  variable: "--font-site-display",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const bengaliSans = Noto_Sans_Bengali({
  variable: "--font-site-bn",
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const bengaliSerif = Noto_Serif_Bengali({
  variable: "--font-site-bn-display",
  subsets: ["bengali"],
  weight: ["500", "600", "700"],
  display: "swap",
});

/** Class names that make the four font variables available below them. */
export const siteFonts = [
  sans.variable,
  display.variable,
  bengaliSans.variable,
  bengaliSerif.variable,
].join(" ");
