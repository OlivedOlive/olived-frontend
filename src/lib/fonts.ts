import { Manrope, Mukta } from "next/font/google";

/**
 * The site's face: Mukta, for headings (bold) and text. It has Latin and extended Latin, so Turkish
 * uses it too. No adjusted fallback: that is Arial under another name, whose Cyrillic and Arabic
 * letters would come before the faces chosen for those languages in styles/theme.css.
 */
export const sans = Mukta({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mukta",
  display: "swap",
  adjustFontFallback: false,
});

/** Russian: Mukta has no Cyrillic. Not preloaded, so only the Russian pages download it. */
export const cyrillic = Manrope({
  subsets: ["cyrillic"],
  variable: "--font-manrope",
  display: "swap",
  preload: false,
});
