import { Manrope, Playfair_Display } from "next/font/google";

/**
 * The site's two faces: Playfair Display for headings, Manrope for text. Both are variable fonts
 * with Latin, extended Latin and Cyrillic, so Russian and Turkish use them too. Only the two
 * upright Latin files are preloaded; the browser fetches the others (italic, extended Latin,
 * Cyrillic) when a page needs them, so they never hold back the first photo.
 * Playfair's default figures are old-style; globals.css asks for lining ones.
 */
export const serif = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif-face",
  display: "swap",
});

/** The same family in italic: it has no name of its own in the CSS, loading its file is enough. */
export const serifItalic = Playfair_Display({
  subsets: ["latin"],
  style: "italic",
  variable: "--font-serif-italic-face",
  display: "swap",
  preload: false,
});

export const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-sans-face",
  display: "swap",
});
