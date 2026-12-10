import {
  Abril_Fatface,
  Archivo_Black,
  Bebas_Neue,
  Cinzel,
  Cormorant_Garamond,
  DM_Serif_Display,
  Great_Vibes,
  Inter,
  Josefin_Sans,
  Libre_Baskerville,
  Lora,
  Montserrat,
  Noto_Naskh_Arabic,
  Noto_Sans_Arabic,
  Oswald,
  Pacifico,
  Playfair_Display,
  Poppins,
  Raleway,
  Roboto_Condensed,
} from "next/font/google";

/*
 * Typefaces of the label editor. All are under the SIL Open Font License, so they may be embedded in
 * the Studio and in print files. They are served from this site and only load when the editor uses
 * them. The backend's text-height check knows each one's x-height (X_HEIGHT in designs/validate.ts):
 * add a typeface in both places.
 */
const robotoCondensed = Roboto_Condensed({ subsets: ["latin", "latin-ext", "cyrillic"], display: "swap", preload: false });
const inter = Inter({ subsets: ["latin", "latin-ext", "cyrillic"], display: "swap", preload: false });
const montserrat = Montserrat({ subsets: ["latin", "latin-ext", "cyrillic"], display: "swap", preload: false });
const oswald = Oswald({ subsets: ["latin", "latin-ext", "cyrillic"], display: "swap", preload: false });
const cormorant = Cormorant_Garamond({ subsets: ["latin", "latin-ext", "cyrillic"], weight: ["400", "600", "700"], style: ["normal", "italic"], display: "swap", preload: false });
const playfair = Playfair_Display({ subsets: ["latin", "latin-ext", "cyrillic"], style: ["normal", "italic"], display: "swap", preload: false });
const lora = Lora({ subsets: ["latin", "latin-ext", "cyrillic"], style: ["normal", "italic"], display: "swap", preload: false });
const greatVibes = Great_Vibes({ subsets: ["latin", "latin-ext"], weight: "400", display: "swap", preload: false });
const poppins = Poppins({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700"], display: "swap", preload: false });
const raleway = Raleway({ subsets: ["latin", "latin-ext", "cyrillic"], display: "swap", preload: false });
const josefin = Josefin_Sans({ subsets: ["latin", "latin-ext"], display: "swap", preload: false });
const cinzel = Cinzel({ subsets: ["latin", "latin-ext"], display: "swap", preload: false });
const bebas = Bebas_Neue({ subsets: ["latin", "latin-ext"], weight: "400", display: "swap", preload: false });
const dmSerif = DM_Serif_Display({ subsets: ["latin", "latin-ext"], weight: "400", style: ["normal", "italic"], display: "swap", preload: false });
const abril = Abril_Fatface({ subsets: ["latin", "latin-ext"], weight: "400", display: "swap", preload: false });
const baskerville = Libre_Baskerville({ subsets: ["latin", "latin-ext"], weight: ["400", "700"], style: ["normal", "italic"], display: "swap", preload: false });
const pacifico = Pacifico({ subsets: ["latin", "latin-ext", "cyrillic"], weight: "400", display: "swap", preload: false });
const archivoBlack = Archivo_Black({ subsets: ["latin", "latin-ext"], weight: "400", display: "swap", preload: false });
const notoSansArabic = Noto_Sans_Arabic({ subsets: ["arabic"], display: "swap", preload: false });
const notoNaskhArabic = Noto_Naskh_Arabic({ subsets: ["arabic"], display: "swap", preload: false });

export type FontKey =
  | "roboto-condensed" | "inter" | "montserrat" | "oswald" | "cormorant" | "playfair" | "lora" | "great-vibes"
  | "poppins" | "raleway" | "josefin-sans" | "cinzel" | "bebas-neue" | "dm-serif-display" | "abril-fatface" | "libre-baskerville" | "pacifico" | "archivo-black"
  | "noto-sans-arabic" | "noto-naskh-arabic" | "serif" | "sans" | "mono";

/** Arabic, Cyrillic and East Asian letters a Latin typeface lacks fall back to these. */
const FALLBACK = `${notoSansArabic.style.fontFamily}, "Hiragino Sans", "Yu Gothic", "Malgun Gothic", "Microsoft JhengHei", sans-serif`;

export const FONTS: { key: FontKey; label: string; group: string; family: string }[] = [
  { key: "roboto-condensed", label: "Roboto Condensed", group: "Label sans", family: robotoCondensed.style.fontFamily },
  { key: "inter", label: "Inter", group: "Label sans", family: inter.style.fontFamily },
  { key: "montserrat", label: "Montserrat", group: "Label sans", family: montserrat.style.fontFamily },
  { key: "poppins", label: "Poppins", group: "Label sans", family: poppins.style.fontFamily },
  { key: "raleway", label: "Raleway", group: "Label sans", family: raleway.style.fontFamily },
  { key: "josefin-sans", label: "Josefin Sans", group: "Label sans", family: josefin.style.fontFamily },
  { key: "oswald", label: "Oswald", group: "Display", family: oswald.style.fontFamily },
  { key: "bebas-neue", label: "Bebas Neue", group: "Display", family: bebas.style.fontFamily },
  { key: "archivo-black", label: "Archivo Black", group: "Display", family: archivoBlack.style.fontFamily },
  { key: "abril-fatface", label: "Abril Fatface", group: "Display", family: abril.style.fontFamily },
  { key: "dm-serif-display", label: "DM Serif Display", group: "Display", family: dmSerif.style.fontFamily },
  { key: "cormorant", label: "Cormorant Garamond", group: "Serif", family: cormorant.style.fontFamily },
  { key: "playfair", label: "Playfair Display", group: "Serif", family: playfair.style.fontFamily },
  { key: "lora", label: "Lora", group: "Serif", family: lora.style.fontFamily },
  { key: "libre-baskerville", label: "Libre Baskerville", group: "Serif", family: baskerville.style.fontFamily },
  { key: "cinzel", label: "Cinzel", group: "Serif", family: cinzel.style.fontFamily },
  { key: "great-vibes", label: "Great Vibes", group: "Script", family: greatVibes.style.fontFamily },
  { key: "pacifico", label: "Pacifico", group: "Script", family: pacifico.style.fontFamily },
  { key: "noto-sans-arabic", label: "Noto Sans Arabic", group: "Arabic", family: notoSansArabic.style.fontFamily },
  { key: "noto-naskh-arabic", label: "Noto Naskh Arabic", group: "Arabic", family: notoNaskhArabic.style.fontFamily },
];

/** Typefaces of designs made before the editor. */
const LEGACY: Record<string, string> = { serif: "Georgia, serif", sans: "Arial, sans-serif", mono: "monospace" };

/** The CSS font-family of a typeface key, with fallbacks for other scripts. */
export function fontFamily(key: string | undefined) {
  const found = FONTS.find((font) => font.key === key);
  return `${found?.family ?? LEGACY[key ?? ""] ?? FONTS[0]!.family}, ${FALLBACK}`;
}

let loading: Promise<unknown> | null = null;

/** Loads every editor typeface, so the canvas never draws with a fallback by mistake. */
export function loadFonts() {
  loading ??= Promise.all(FONTS.flatMap(({ family }) =>
    ["400", "700", "italic 400"].map((style) => document.fonts.load(`${style} 16px ${family}`).catch(() => [])),
  ));
  return loading;
}
