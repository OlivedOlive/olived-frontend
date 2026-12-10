import { SAFE_MARGIN, TRANSPARENT, type LabelElement, type LabelSize, type Layout } from "./layout";
import { CARD_THEMES, THEME_KINDS, themeShapes, type ThemeKind } from "./label-themes";

/**
 * Ready-made looks for a label: a pairing of typefaces and a palette. A palette has a background, a text
 * colour and an accent; a two-tone palette gives the two sides their own background and text colour, so
 * the front stands out. A style restyles the blocks already on the label by their role: the wording and
 * the positions stay. Body text only uses typefaces at least as tall as the template's (x-height 0.52 or
 * more), so a label that passed the text height check still passes.
 */
export type LabelPalette = {
  background: string;
  ink: string;
  accent: string;
  /** The left and right sides, when they differ from the front. */
  side?: { background: string; ink: string };
};
/** `outline`: only the outline of the letters is printed (the brand and the claim, never the small text). */
type Type = { font: string; weight?: LabelElement["weight"]; italic?: boolean; uppercase?: boolean; tracking?: number; outline?: boolean };
/** "photo": the client's own photo (or logo) is part of the design; "clear": a transparent label. */
export type StyleGroup = "light" | "dark" | "twoTone" | "shapes" | "multi" | "photo" | "clear" | "theme";
/**
 * Shapes a style draws under the text, as ordinary blocks the client can recolour, round, move or delete:
 * a rounded colour card or an arch holding the text (with `outer` around it), cards on every side,
 * colour bands at the top and foot, stripes along the edges, a double frame, or a medallion behind the
 * brand. `tones` are the extra colours of bands, stripes, frames and rings.
 * Multi-colour decors use every tone: layered waves along the foot, a rainbow of arches, a mosaic of
 * tiles, rings of colour, corner brackets, rows of dots, three-colour bands, or a different colour
 * around each panel's card ("blocks").
 * More: a bar down the edge of the front ("sidebar"), a broad band across the top or the foot ("header",
 * "footer"), fine lines at the top and the foot ("pinstripes"), a frame on every panel ("frames"), the
 * classic oval cartouche of olive oil and wine labels ("oval"), an art-deco diamond behind the front
 * ("diamond") and an olive branch above the brand ("olives").
 */
export type DecorKind = "card" | "pill" | "arch" | "cards" | "bands" | "stripes" | "frame" | "medallion"
  | "waves" | "rainbow" | "mosaic" | "rings" | "corners" | "dots" | "tricolour" | "blocks"
  | "sidebar" | "header" | "footer" | "pinstripes" | "frames" | "oval" | "diamond" | "olives" | "photo" | ThemeKind;
/**
 * Where a photo style puts the client's photo: over the whole label, the front and the left side, the
 * front only, a window at the top of the front, or a strip across the top of the front and the right side.
 */
export type PhotoPlace = "all" | "frontLeft" | "front" | "window" | "strip";
/**
 * A photo style also takes `photo` (where the photo goes) and `veil`: how solid the panel of colour that
 * holds the text over the photo is, from 0 (none) to 1 (opaque).
 */
export type Decor = { kind: DecorKind; outer?: string; tones?: string[]; photo?: PhotoPlace; veil?: number };
/** Where a style takes its colours from: the gallery can show one part of the world at a time. */
export const STYLE_REGIONS = ["tunisia", "mediterranean", "europe", "middleEast", "africa", "asia", "oceania", "americas"] as const;
export type StyleRegion = typeof STYLE_REGIONS[number];
/**
 * How a style lays out the front: the text to the left, the centre or the right; the logo (or the brand)
 * above the product name, under it, or at the foot of the text; and the logo's width as a share of the
 * panel. Without one, the front is centred with the logo on top: the template's own arrangement.
 */
export type Arrange = { align?: "left" | "center" | "right"; order?: "logoTop" | "nameTop" | "logoBottom"; logo?: number };
export type LabelStyle = {
  key: string;
  /** A place, the same in every language. */
  name: string;
  group: StyleGroup;
  region: StyleRegion;
  decor?: Decor;
  arrange?: Arrange;
  heading: Type;
  title: Type;
  body: Type;
  accent: Type;
  palette: LabelPalette;
};

// Typeface pairings, shared by several palettes.
const CLASSIC = {
  heading: { font: "playfair", weight: 700, uppercase: true, tracking: .06 },
  title: { font: "lora", weight: 700 },
  body: { font: "roboto-condensed", weight: 400 },
  accent: { font: "playfair", italic: true },
} satisfies Pick<LabelStyle, "heading" | "title" | "body" | "accent">;
const MODERN = {
  heading: { font: "montserrat", weight: 700, uppercase: true, tracking: .12 },
  title: { font: "montserrat", weight: 600 },
  body: { font: "inter", weight: 400 },
  accent: { font: "montserrat", weight: 500, uppercase: true, tracking: .08 },
} satisfies Pick<LabelStyle, "heading" | "title" | "body" | "accent">;
const MINIMAL = {
  heading: { font: "inter", weight: 600, uppercase: true, tracking: .22 },
  title: { font: "inter", weight: 500 },
  body: { font: "inter", weight: 400 },
  accent: { font: "inter", weight: 400, italic: true },
} satisfies Pick<LabelStyle, "heading" | "title" | "body" | "accent">;
const HERITAGE = {
  heading: { font: "cormorant", weight: 700, uppercase: true, tracking: .08 },
  // Product names are required texts: a typeface with tall small letters keeps them over the minimum.
  title: { font: "lora", weight: 700 },
  body: { font: "roboto-condensed", weight: 400 },
  accent: { font: "cormorant", italic: true, weight: 600 },
} satisfies Pick<LabelStyle, "heading" | "title" | "body" | "accent">;
const BOLD = {
  heading: { font: "oswald", weight: 700, uppercase: true, tracking: .04 },
  title: { font: "montserrat", weight: 700 },
  body: { font: "roboto-condensed", weight: 400 },
  accent: { font: "oswald", weight: 500, uppercase: true, tracking: .1 },
} satisfies Pick<LabelStyle, "heading" | "title" | "body" | "accent">;
const EDITORIAL = {
  heading: { font: "playfair", weight: 700, tracking: .01 },
  title: { font: "montserrat", weight: 600 },
  body: { font: "inter", weight: 400 },
  accent: { font: "playfair", italic: true },
} satisfies Pick<LabelStyle, "heading" | "title" | "body" | "accent">;
// The script face only on the claim: the brand name is a required text, and a script's small letters
// could fall under a market's minimum text height.
const SCRIPT = {
  heading: { font: "playfair", weight: 700, italic: true },
  title: { font: "playfair", weight: 700, uppercase: true, tracking: .06 },
  body: { font: "roboto-condensed", weight: 400 },
  accent: { font: "great-vibes", weight: 400 },
} satisfies Pick<LabelStyle, "heading" | "title" | "body" | "accent">;
type Pairing = Pick<LabelStyle, "heading" | "title" | "body" | "accent">;
// Typefaces with a single weight are set at 400.
const DECO: Pairing = {
  heading: { font: "cinzel", weight: 700, tracking: .08 },
  title: { font: "poppins", weight: 600 },
  body: { font: "inter", weight: 400 },
  accent: { font: "josefin-sans", weight: 600, uppercase: true, tracking: .14 },
};
const ROUND: Pairing = {
  heading: { font: "poppins", weight: 700, tracking: .02 },
  title: { font: "poppins", weight: 600 },
  body: { font: "poppins", weight: 400 },
  accent: { font: "poppins", weight: 500, italic: true },
};
const POSTER: Pairing = {
  heading: { font: "bebas-neue", weight: 400, tracking: .06 },
  title: { font: "archivo-black", weight: 400 },
  body: { font: "roboto-condensed", weight: 400 },
  accent: { font: "bebas-neue", weight: 400, tracking: .12 },
};
const FASHION: Pairing = {
  heading: { font: "dm-serif-display", weight: 400 },
  title: { font: "raleway", weight: 600 },
  body: { font: "inter", weight: 400 },
  accent: { font: "dm-serif-display", weight: 400, italic: true },
};
const RETRO: Pairing = {
  heading: { font: "abril-fatface", weight: 400, tracking: .02 },
  title: { font: "libre-baskerville", weight: 700 },
  body: { font: "roboto-condensed", weight: 400 },
  accent: { font: "pacifico", weight: 400 },
};
const APOTHECARY: Pairing = {
  heading: { font: "libre-baskerville", weight: 700, uppercase: true, tracking: .1 },
  title: { font: "lora", weight: 700 },
  body: { font: "inter", weight: 400 },
  accent: { font: "cinzel", weight: 500, tracking: .08 },
};
// The script face only on the claim, as in SCRIPT.
const FARM: Pairing = {
  heading: { font: "poppins", weight: 700, uppercase: true, tracking: .1 },
  title: { font: "poppins", weight: 600 },
  body: { font: "roboto-condensed", weight: 400 },
  accent: { font: "pacifico", weight: 400 },
};
const SWISS: Pairing = {
  heading: { font: "archivo-black", weight: 400, tracking: -.01 },
  title: { font: "inter", weight: 700 },
  body: { font: "inter", weight: 400 },
  accent: { font: "inter", weight: 500, uppercase: true, tracking: .16 },
};
const ELEGANT: Pairing = {
  heading: { font: "cinzel", weight: 600, tracking: .12 },
  title: { font: "lora", weight: 600, italic: true },
  body: { font: "inter", weight: 400 },
  accent: { font: "great-vibes", weight: 400 },
};
const CONDENSED: Pairing = {
  heading: { font: "oswald", weight: 600, uppercase: true, tracking: .14 },
  title: { font: "oswald", weight: 500 },
  body: { font: "roboto-condensed", weight: 400 },
  accent: { font: "josefin-sans", weight: 600, uppercase: true, tracking: .1 },
};
const LUXE: Pairing = {
  heading: { font: "playfair", weight: 600, uppercase: true, tracking: .28 },
  title: { font: "raleway", weight: 600, uppercase: true, tracking: .12 },
  body: { font: "inter", weight: 400 },
  accent: { font: "cormorant", weight: 600, italic: true },
};
const MAGAZINE: Pairing = {
  heading: { font: "dm-serif-display", weight: 400, italic: true },
  title: { font: "inter", weight: 700, tracking: -.01 },
  body: { font: "inter", weight: 400 },
  accent: { font: "dm-serif-display", weight: 400, italic: true },
};

// Outlined letters on the brand and the claim: large type, so the thin outline still reads.
const OUTLINE_BOLD: Pairing = {
  heading: { font: "bebas-neue", weight: 400, tracking: .06, outline: true },
  title: { font: "archivo-black", weight: 400 },
  body: { font: "roboto-condensed", weight: 400 },
  accent: { font: "bebas-neue", weight: 400, tracking: .12 },
};
const OUTLINE_SERIF: Pairing = {
  heading: { font: "playfair", weight: 700, uppercase: true, tracking: .08, outline: true },
  title: { font: "lora", weight: 700 },
  body: { font: "inter", weight: 400 },
  accent: { font: "cormorant", weight: 600, italic: true },
};
const OUTLINE_ROUND: Pairing = {
  heading: { font: "poppins", weight: 700, tracking: .02, outline: true },
  title: { font: "poppins", weight: 600 },
  body: { font: "poppins", weight: 400 },
  accent: { font: "poppins", weight: 500, italic: true },
};

const MULTI_KINDS: DecorKind[] = ["waves", "rainbow", "mosaic", "rings", "corners", "dots", "tricolour", "blocks", "olives"];
const ALIGNS = { l: "left", c: "center", r: "right" } as const;
const ORDERS = { t: "logoTop", n: "nameTop", b: "logoBottom" } as const;
const LOGO_WIDTHS: Record<string, number> = { "-": .48, "+": .78, "++": .9 };
/**
 * A style in one line. Colours: background, text, accent, then a two-tone side's background and text.
 * The arrangement is written as align (l, c, r), logo place (t on top, n under the name, b at the
 * foot) and an optional logo size (- smaller, + larger, ++ largest): "lt+" is left, logo on top, larger.
 * The group follows from the look: multi-colour shapes, other shapes, two-tone, dark or light.
 */
function style(key: string, name: string, region: StyleRegion, fonts: Pairing, colours: string[], decor?: Decor, arrange?: string): LabelStyle {
  const [background, ink, accent, sideBackground, sideInk] = colours as [string, string, string, string?, string?];
  const rgb = [1, 3, 5].map((i) => parseInt(background.slice(i, i + 2), 16) / 255);
  const dark = .2126 * rgb[0]! + .7152 * rgb[1]! + .0722 * rgb[2]! < .5;
  const group: StyleGroup = decor?.kind === "photo" ? "photo"
    : background === TRANSPARENT ? "clear"
    : decor && (THEME_KINDS as readonly string[]).includes(decor.kind) ? "theme"
    : decor
    ? MULTI_KINDS.includes(decor.kind) ? "multi" : "shapes"
    : sideBackground ? "twoTone" : dark ? "dark" : "light";
  const a = arrange?.match(/^([lcr])([tnb])(\+\+|\+|-)?$/);
  return {
    key, name, group, region, ...fonts,
    palette: { background, ink, accent, ...(sideBackground && sideInk ? { side: { background: sideBackground, ink: sideInk } } : {}) },
    ...(decor ? { decor } : {}),
    ...(a ? { arrange: { align: ALIGNS[a[1] as "l"], order: ORDERS[a[2] as "t"], ...(a[3] ? { logo: LOGO_WIDTHS[a[3]] } : {}) } } : {}),
  };
}
const d = (kind: DecorKind, tones: string[], outer?: string): Decor => ({ kind, tones, ...(outer ? { outer } : {}) });
/** A photo style: where the photo goes and how solid the colour panel holding the text over it is. */
const ph = (photo: PhotoPlace, veil: number, tones: string[] = []): Decor => ({ kind: "photo", photo, veil, tones });
const CLEAR = TRANSPARENT;

export const LABEL_STYLES: LabelStyle[] = [
  // Light
  { key: "carthage", name: "Carthage", group: "light", region: "tunisia", ...CLASSIC, palette: { background: "#f3ead6", ink: "#2a2318", accent: "#8a6a2c" } },
  { key: "sidi-bou-said", name: "Sidi Bou Said", group: "light", region: "tunisia", ...MODERN, palette: { background: "#ffffff", ink: "#1d4e89", accent: "#2f7fc1" } },
  { key: "zitouna", name: "Zitouna", group: "light", region: "tunisia", ...MINIMAL, palette: { background: "#ffffff", ink: "#161616", accent: "#6d7a45" } },
  { key: "tozeur", name: "Tozeur", group: "light", region: "tunisia", ...HERITAGE, palette: { background: "#ecdcb9", ink: "#4a2c17", accent: "#b5562c" } },
  { key: "monastir", name: "Monastir", group: "light", region: "tunisia", ...BOLD, palette: { background: "#f6f4ee", ink: "#1f2a24", accent: "#b8332a" } },
  { key: "djerba", name: "Djerba", group: "light", region: "tunisia", ...EDITORIAL, palette: { background: "#faf3e3", ink: "#0f5c5a", accent: "#e07a2f" } },
  { key: "dougga", name: "Dougga", group: "light", region: "tunisia", ...SCRIPT, palette: { background: "#f7f1e6", ink: "#3b2f22", accent: "#9c7b3c" } },
  { key: "korbous", name: "Korbous", group: "light", region: "tunisia", ...MINIMAL, palette: { background: "#eef3ec", ink: "#22402c", accent: "#5f8a3a" } },
  // Dark
  { key: "kairouan", name: "Kairouan", group: "dark", region: "tunisia", ...HERITAGE, palette: { background: "#0e2a3f", ink: "#f2e9d3", accent: "#d1aa52" } },
  { key: "sfax", name: "Sfax", group: "dark", region: "tunisia", ...MODERN, palette: { background: "#13241c", ink: "#f4f1e8", accent: "#c8a951" } },
  { key: "medina", name: "Medina", group: "dark", region: "tunisia", ...CLASSIC, palette: { background: "#2b1a14", ink: "#f3e6cf", accent: "#c99a4a" } },
  { key: "nuit", name: "Nuit de Tunis", group: "dark", region: "tunisia", ...MINIMAL, palette: { background: "#111111", ink: "#f5f5f5", accent: "#c8a951" } },
  { key: "bizerte", name: "Bizerte", group: "dark", region: "tunisia", ...BOLD, palette: { background: "#0b3b4f", ink: "#eef6f6", accent: "#f2b134" } },
  { key: "hammamet", name: "Hammamet", group: "dark", region: "tunisia", ...EDITORIAL, palette: { background: "#4a1d2f", ink: "#f6e9e0", accent: "#e0b25b" } },
  { key: "el-jem", name: "El Jem", group: "dark", region: "tunisia", ...SCRIPT, palette: { background: "#1d2b22", ink: "#efe6cf", accent: "#cfa64f" } },
  // Two-tone: a coloured front, lighter sides (or the other way round)
  { key: "tabarka", name: "Tabarka", group: "twoTone", region: "tunisia", ...CLASSIC, palette: { background: "#1f4d2b", ink: "#f4efe1", accent: "#c8a951", side: { background: "#f4efe1", ink: "#1f4d2b" } } },
  { key: "mahdia", name: "Mahdia", group: "twoTone", region: "tunisia", ...MODERN, palette: { background: "#0f3c6e", ink: "#ffffff", accent: "#e0b25b", side: { background: "#ffffff", ink: "#0f3c6e" } } },
  { key: "nabeul", name: "Nabeul", group: "twoTone", region: "tunisia", ...EDITORIAL, palette: { background: "#c65a2e", ink: "#fff6ea", accent: "#ffd79a", side: { background: "#fff6ea", ink: "#4a2c17" } } },
  { key: "kerkennah", name: "Kerkennah", group: "twoTone", region: "tunisia", ...MINIMAL, palette: { background: "#1a1a1a", ink: "#fafafa", accent: "#b08d57", side: { background: "#efe7d6", ink: "#1a1a1a" } } },
  { key: "olive-grove", name: "Olive Grove", group: "twoTone", region: "tunisia", ...HERITAGE, palette: { background: "#5d6b30", ink: "#fffbe9", accent: "#e2c46b", side: { background: "#f7f2df", ink: "#2f3a17" } } },
  { key: "saffron", name: "Saffron", group: "twoTone", region: "tunisia", ...BOLD, palette: { background: "#e8b33f", ink: "#2a1d0b", accent: "#7a2e1b", side: { background: "#fff8e8", ink: "#2a1d0b" } } },
  { key: "jasmine", name: "Jasmine", group: "twoTone", region: "tunisia", ...SCRIPT, palette: { background: "#f6f1e7", ink: "#2c3b2a", accent: "#8a6a2c", side: { background: "#2c3b2a", ink: "#f6f1e7" } } },
  { key: "chenini", name: "Chenini", group: "twoTone", region: "tunisia", ...CLASSIC, palette: { background: "#7a2e22", ink: "#f8eadb", accent: "#e8bd73", side: { background: "#f3e2cc", ink: "#4b1d15" } } },
  { key: "tuscany", name: "Tuscany", group: "light", region: "mediterranean", ...CLASSIC, palette: { background: "#f2e6cf", ink: "#3c2a1e", accent: "#8b3a1e" } },
  { key: "santorini", name: "Santorini", group: "twoTone", region: "mediterranean", ...MODERN, palette: { background: "#1f5fa8", ink: "#ffffff", accent: "#f4e3a1", side: { background: "#ffffff", ink: "#1f5fa8" } } },
  { key: "seville", name: "Seville", group: "twoTone", region: "mediterranean", ...EDITORIAL, palette: { background: "#b52b27", ink: "#fff4e0", accent: "#f0c05a", side: { background: "#fff4e0", ink: "#5e1512" } } },
  { key: "puglia", name: "Puglia", group: "dark", region: "mediterranean", ...HERITAGE, palette: { background: "#2f3a1d", ink: "#f2edd9", accent: "#cbb26a" } },
  { key: "provence", name: "Provence", group: "light", region: "mediterranean", ...SCRIPT, palette: { background: "#efeaf5", ink: "#3d3566", accent: "#7a6aa8" } },
  { key: "crete", name: "Crete", group: "light", region: "mediterranean", ...BOLD, palette: { background: "#fbf6ec", ink: "#1d3557", accent: "#c8553d" } },
  { key: "sicily", name: "Sicily", group: "twoTone", region: "mediterranean", ...CLASSIC, palette: { background: "#f3c64a", ink: "#2a1f0c", accent: "#1f5f8b", side: { background: "#fffaf0", ink: "#2a1f0c" } } },
  { key: "amalfi", name: "Amalfi", group: "light", region: "mediterranean", ...EDITORIAL, palette: { background: "#fffbea", ink: "#24548a", accent: "#e1b40f" } },
  { key: "paris", name: "Paris", group: "dark", region: "europe", ...EDITORIAL, palette: { background: "#1c1c1c", ink: "#f5f0e6", accent: "#b89b5e" } },
  { key: "oslo", name: "Oslo", group: "light", region: "europe", ...MINIMAL, palette: { background: "#f4f4f1", ink: "#23303a", accent: "#8aa1b1" } },
  { key: "london", name: "London", group: "dark", region: "europe", ...CLASSIC, palette: { background: "#14322a", ink: "#f1ece0", accent: "#c5a253" } },
  { key: "lisbon", name: "Lisbon", group: "twoTone", region: "europe", ...MODERN, palette: { background: "#ffffff", ink: "#1b4f9c", accent: "#e8b04a", side: { background: "#1b4f9c", ink: "#ffffff" } } },
  { key: "vienna", name: "Vienna", group: "light", region: "europe", ...HERITAGE, palette: { background: "#f7f0e3", ink: "#5a1f2b", accent: "#a8843c" } },
  { key: "berlin", name: "Berlin", group: "light", region: "europe", ...BOLD, palette: { background: "#ffffff", ink: "#111111", accent: "#d62828" } },
  { key: "copenhagen", name: "Copenhagen", group: "twoTone", region: "europe", ...MINIMAL, palette: { background: "#3f5a4c", ink: "#f4f1ea", accent: "#e6c98f", side: { background: "#f4f1ea", ink: "#3f5a4c" } } },
  { key: "istanbul", name: "Istanbul", group: "dark", region: "middleEast", ...CLASSIC, palette: { background: "#102a5c", ink: "#f4ecd8", accent: "#c9a54c" } },
  { key: "isfahan", name: "Isfahan", group: "twoTone", region: "middleEast", ...HERITAGE, palette: { background: "#1d6f8a", ink: "#fbf3e4", accent: "#e7c06a", side: { background: "#fbf3e4", ink: "#134a5c" } } },
  { key: "petra", name: "Petra", group: "light", region: "middleEast", ...CLASSIC, palette: { background: "#f0d9c4", ink: "#5a2c1e", accent: "#a24a2a" } },
  { key: "beirut", name: "Beirut", group: "light", region: "middleEast", ...EDITORIAL, palette: { background: "#ffffff", ink: "#1a1a1a", accent: "#2e7d32" } },
  { key: "muscat", name: "Muscat", group: "twoTone", region: "middleEast", ...MODERN, palette: { background: "#8a1c2b", ink: "#ffffff", accent: "#e6c27a", side: { background: "#ffffff", ink: "#8a1c2b" } } },
  { key: "dubai", name: "Dubai", group: "dark", region: "middleEast", ...MINIMAL, palette: { background: "#0a0a0a", ink: "#f1e6c8", accent: "#d4af37" } },
  { key: "damascus", name: "Damascus", group: "dark", region: "middleEast", ...SCRIPT, palette: { background: "#2b3a2f", ink: "#f3ead6", accent: "#c9a24a" } },
  { key: "jeddah", name: "Jeddah", group: "light", region: "middleEast", ...BOLD, palette: { background: "#f6efe2", ink: "#0f4c3a", accent: "#b8862e" } },
  { key: "marrakech", name: "Marrakech", group: "twoTone", region: "africa", ...HERITAGE, palette: { background: "#b3442c", ink: "#fbefdc", accent: "#e9b949", side: { background: "#fbefdc", ink: "#5a2014" } } },
  { key: "fes", name: "Fes", group: "dark", region: "africa", ...CLASSIC, palette: { background: "#0d4f5c", ink: "#f5ecd9", accent: "#e0b04c" } },
  { key: "sahara", name: "Sahara", group: "light", region: "africa", ...HERITAGE, palette: { background: "#e8cfa0", ink: "#4b2e15", accent: "#9a4f1e" } },
  { key: "dakar", name: "Dakar", group: "twoTone", region: "africa", ...BOLD, palette: { background: "#f2c12e", ink: "#1d1d1b", accent: "#b3261e", side: { background: "#1d1d1b", ink: "#f7f1e1" } } },
  { key: "accra", name: "Accra", group: "twoTone", region: "africa", ...BOLD, palette: { background: "#1f7a3e", ink: "#fff8e1", accent: "#f4c430", side: { background: "#fff8e1", ink: "#8b1e1e" } } },
  { key: "nairobi", name: "Nairobi", group: "dark", region: "africa", ...MODERN, palette: { background: "#2a2522", ink: "#f3ead9", accent: "#d97a2b" } },
  { key: "addis", name: "Addis Ababa", group: "light", region: "africa", ...EDITORIAL, palette: { background: "#fbf4e6", ink: "#2f4f2f", accent: "#c8102e" } },
  { key: "cape-town", name: "Cape Town", group: "light", region: "africa", ...MINIMAL, palette: { background: "#ffffff", ink: "#12355b", accent: "#e2a03f" } },
  { key: "zanzibar", name: "Zanzibar", group: "twoTone", region: "africa", ...SCRIPT, palette: { background: "#146c78", ink: "#fdf6e9", accent: "#f0c27b", side: { background: "#fdf6e9", ink: "#0f4c55" } } },
  { key: "cairo", name: "Cairo", group: "dark", region: "africa", ...HERITAGE, palette: { background: "#1c2c4c", ink: "#f1e3c3", accent: "#d4a537" } },
  { key: "lagos", name: "Lagos", group: "light", region: "africa", ...BOLD, palette: { background: "#fff7e8", ink: "#0b6e4f", accent: "#e85d04" } },
  { key: "kyoto", name: "Kyoto", group: "light", region: "asia", ...MINIMAL, palette: { background: "#f5efe4", ink: "#2b2b2b", accent: "#b7282e" } },
  { key: "tokyo", name: "Tokyo Night", group: "dark", region: "asia", ...MODERN, palette: { background: "#1b1f3b", ink: "#f1ede4", accent: "#e8a33d" } },
  { key: "matcha", name: "Uji Matcha", group: "twoTone", region: "asia", ...MINIMAL, palette: { background: "#5f7a3a", ink: "#f6f2e6", accent: "#e9d8a6", side: { background: "#f6f2e6", ink: "#34431f" } } },
  { key: "seoul", name: "Seoul", group: "light", region: "asia", ...MODERN, palette: { background: "#ffffff", ink: "#1f2b5b", accent: "#d6336c" } },
  { key: "hanok", name: "Hanok", group: "twoTone", region: "asia", ...HERITAGE, palette: { background: "#2f3e46", ink: "#f4ede1", accent: "#c9a227", side: { background: "#efe6d6", ink: "#2f3e46" } } },
  { key: "shanghai", name: "Shanghai", group: "dark", region: "asia", ...CLASSIC, palette: { background: "#7a1414", ink: "#f8e7c9", accent: "#e4b84c" } },
  { key: "jade", name: "Jade", group: "light", region: "asia", ...EDITORIAL, palette: { background: "#eaf2ec", ink: "#1e4d3a", accent: "#b58b3c" } },
  { key: "kerala", name: "Kerala", group: "twoTone", region: "asia", ...BOLD, palette: { background: "#1e5631", ink: "#fff6df", accent: "#f2b632", side: { background: "#fff6df", ink: "#1e5631" } } },
  { key: "jaipur", name: "Jaipur", group: "twoTone", region: "asia", ...EDITORIAL, palette: { background: "#c9566b", ink: "#fff5f2", accent: "#f7d080", side: { background: "#fff5f2", ink: "#6b2131" } } },
  { key: "bali", name: "Bali", group: "light", region: "asia", ...SCRIPT, palette: { background: "#f4ead8", ink: "#3b4a2f", accent: "#c46a3b" } },
  { key: "hanoi", name: "Hanoi", group: "dark", region: "asia", ...HERITAGE, palette: { background: "#22313f", ink: "#f4ecdc", accent: "#d9a441" } },
  { key: "bangkok", name: "Bangkok", group: "twoTone", region: "asia", ...CLASSIC, palette: { background: "#4a2a6b", ink: "#fbf3e2", accent: "#e3b23c", side: { background: "#fbf3e2", ink: "#4a2a6b" } } },
  { key: "napa", name: "Napa Valley", group: "light", region: "americas", ...EDITORIAL, palette: { background: "#f7f2ea", ink: "#2d3b2d", accent: "#a0522d" } },
  { key: "oaxaca", name: "Oaxaca", group: "twoTone", region: "americas", ...BOLD, palette: { background: "#c73a6b", ink: "#fff5e6", accent: "#ffd23f", side: { background: "#fff5e6", ink: "#2b5f75" } } },
  { key: "mendoza", name: "Mendoza", group: "dark", region: "americas", ...CLASSIC, palette: { background: "#3d0f1d", ink: "#f5e6d3", accent: "#d6a85a" } },
  { key: "bahia", name: "Bahia", group: "twoTone", region: "americas", ...SCRIPT, palette: { background: "#00796b", ink: "#fffbea", accent: "#ffca28", side: { background: "#fffbea", ink: "#004d40" } } },
  { key: "new-york", name: "New York", group: "light", region: "americas", ...BOLD, palette: { background: "#ffffff", ink: "#111111", accent: "#e63946" } },
  { key: "montreal", name: "Montréal", group: "light", region: "americas", ...MINIMAL, palette: { background: "#f6f3ee", ink: "#273043", accent: "#b23a48" } },
  { key: "cartagena", name: "Cartagena", group: "twoTone", region: "americas", ...MODERN, palette: { background: "#f2a541", ink: "#2a1a0a", accent: "#1d6a96", side: { background: "#fff7ea", ink: "#2a1a0a" } } },
  // Shapes and several colours: cards, arches, bands, stripes, frames and medallions under the text
  { key: "sidi-card", name: "Sidi Bou Said Card", group: "shapes", region: "tunisia", ...MODERN, palette: { background: "#ffffff", ink: "#1d4e89", accent: "#2f7fc1" }, decor: { kind: "card", outer: "#1d4e89", tones: ["#7fb3e0"] } },
  { key: "carthage-arch", name: "Carthage Arch", group: "shapes", region: "tunisia", ...CLASSIC, palette: { background: "#f6edd9", ink: "#3a2a17", accent: "#8a6a2c" }, decor: { kind: "arch", outer: "#7a2e22" } },
  { key: "djerba-bands", name: "Djerba Bands", group: "shapes", region: "tunisia", ...EDITORIAL, palette: { background: "#faf3e3", ink: "#0f5c5a", accent: "#e07a2f" }, decor: { kind: "bands", tones: ["#0f5c5a", "#e07a2f"] } },
  { key: "kairouan-frame", name: "Kairouan Frame", group: "shapes", region: "tunisia", ...HERITAGE, palette: { background: "#0e2a3f", ink: "#f2e9d3", accent: "#d1aa52" }, decor: { kind: "frame", tones: ["#d1aa52", "#f2e9d3"] } },
  { key: "nabeul-stripes", name: "Nabeul Stripes", group: "shapes", region: "tunisia", ...BOLD, palette: { background: "#fff6ea", ink: "#4a2c17", accent: "#c65a2e" }, decor: { kind: "stripes", tones: ["#c65a2e", "#2f6b4f", "#e8b33f"] } },
  { key: "zitouna-medallion", name: "Zitouna Medallion", group: "shapes", region: "tunisia", ...MINIMAL, palette: { background: "#f4f1e6", ink: "#22402c", accent: "#5f8a3a" }, decor: { kind: "medallion", tones: ["#e3e8d2", "#5f8a3a"] } },
  { key: "santorini-arch", name: "Santorini Arch", group: "shapes", region: "mediterranean", ...MODERN, palette: { background: "#ffffff", ink: "#1f5fa8", accent: "#1f5fa8" }, decor: { kind: "arch", outer: "#1f5fa8" } },
  { key: "amalfi-bands", name: "Amalfi Lemon", group: "shapes", region: "mediterranean", ...EDITORIAL, palette: { background: "#fffbea", ink: "#24548a", accent: "#c99a06" }, decor: { kind: "bands", tones: ["#e1b40f", "#24548a"] } },
  { key: "seville-cards", name: "Seville Tiles", group: "shapes", region: "mediterranean", ...CLASSIC, palette: { background: "#fff4e0", ink: "#5e1512", accent: "#b52b27", side: { background: "#fff4e0", ink: "#5e1512" } }, decor: { kind: "cards", outer: "#b52b27", tones: ["#f0c05a"] } },
  { key: "provence-pill", name: "Provence Capsule", group: "shapes", region: "mediterranean", ...SCRIPT, palette: { background: "#f7f3fb", ink: "#3d3566", accent: "#7a6aa8" }, decor: { kind: "pill", outer: "#7a6aa8" } },
  { key: "paris-frame", name: "Paris Frame", group: "shapes", region: "europe", ...EDITORIAL, palette: { background: "#1c1c1c", ink: "#f5f0e6", accent: "#b89b5e" }, decor: { kind: "frame", tones: ["#b89b5e", "#6b5a36"] } },
  { key: "oslo-card", name: "Oslo Card", group: "shapes", region: "europe", ...MINIMAL, palette: { background: "#ffffff", ink: "#23303a", accent: "#8aa1b1" }, decor: { kind: "card", outer: "#c9d6de" } },
  { key: "lisbon-stripes", name: "Lisbon Azulejo", group: "shapes", region: "europe", ...MODERN, palette: { background: "#ffffff", ink: "#1b4f9c", accent: "#c98f1e" }, decor: { kind: "stripes", tones: ["#1b4f9c", "#e8b04a", "#1b4f9c"] } },
  { key: "vienna-pill", name: "Vienna Capsule", group: "shapes", region: "europe", ...HERITAGE, palette: { background: "#f7f0e3", ink: "#5a1f2b", accent: "#a8843c" }, decor: { kind: "pill", outer: "#5a1f2b", tones: ["#a8843c"] } },
  { key: "istanbul-arch", name: "Istanbul Arch", group: "shapes", region: "middleEast", ...CLASSIC, palette: { background: "#f4ecd8", ink: "#102a5c", accent: "#a8842e" }, decor: { kind: "arch", outer: "#102a5c" } },
  { key: "isfahan-medallion", name: "Isfahan Medallion", group: "shapes", region: "middleEast", ...HERITAGE, palette: { background: "#0f3f50", ink: "#fbf3e4", accent: "#e7c06a" }, decor: { kind: "medallion", tones: ["#1d6f8a", "#e7c06a"] } },
  { key: "dubai-pill", name: "Dubai Capsule", group: "shapes", region: "middleEast", ...MINIMAL, palette: { background: "#111111", ink: "#f1e6c8", accent: "#d4af37" }, decor: { kind: "pill", outer: "#d4af37" } },
  { key: "petra-cards", name: "Petra Cards", group: "shapes", region: "middleEast", ...CLASSIC, palette: { background: "#fbf1e6", ink: "#5a2c1e", accent: "#a24a2a", side: { background: "#fbf1e6", ink: "#5a2c1e" } }, decor: { kind: "cards", outer: "#c98b6a", tones: ["#5a2c1e"] } },
  { key: "marrakech-arch", name: "Marrakech Arch", group: "shapes", region: "africa", ...HERITAGE, palette: { background: "#fbefdc", ink: "#5a2014", accent: "#b3442c" }, decor: { kind: "arch", outer: "#b3442c", tones: ["#e9b949"] } },
  { key: "accra-bands", name: "Accra Kente", group: "shapes", region: "africa", ...BOLD, palette: { background: "#fff8e1", ink: "#1f3d1f", accent: "#b3261e" }, decor: { kind: "bands", tones: ["#1f7a3e", "#f4c430"] } },
  { key: "dakar-stripes", name: "Dakar Stripes", group: "shapes", region: "africa", ...BOLD, palette: { background: "#1d1d1b", ink: "#f7f1e1", accent: "#f2c12e" }, decor: { kind: "stripes", tones: ["#f2c12e", "#1f7a3e", "#c0392b"] } },
  { key: "zanzibar-cards", name: "Zanzibar Cards", group: "shapes", region: "africa", ...SCRIPT, palette: { background: "#fdf6e9", ink: "#0f4c55", accent: "#146c78", side: { background: "#fdf6e9", ink: "#0f4c55" } }, decor: { kind: "cards", outer: "#146c78", tones: ["#f0c27b"] } },
  { key: "kyoto-sun", name: "Kyoto Sun", group: "shapes", region: "asia", ...MINIMAL, palette: { background: "#f5efe4", ink: "#2b2b2b", accent: "#b7282e" }, decor: { kind: "medallion", tones: ["#efd9cf", "#b7282e"] } },
  { key: "seoul-pill", name: "Seoul Capsule", group: "shapes", region: "asia", ...MODERN, palette: { background: "#ffffff", ink: "#1f2b5b", accent: "#d6336c" }, decor: { kind: "pill", outer: "#f3c6d6" } },
  { key: "jaipur-arch", name: "Jaipur Arch", group: "shapes", region: "asia", ...EDITORIAL, palette: { background: "#fff5f2", ink: "#6b2131", accent: "#c9566b" }, decor: { kind: "arch", outer: "#c9566b", tones: ["#f7d080"] } },
  { key: "shanghai-frame", name: "Shanghai Frame", group: "shapes", region: "asia", ...CLASSIC, palette: { background: "#7a1414", ink: "#f8e7c9", accent: "#e4b84c" }, decor: { kind: "frame", tones: ["#e4b84c", "#f8e7c9"] } },
  { key: "bangkok-cards", name: "Bangkok Cards", group: "shapes", region: "asia", ...CLASSIC, palette: { background: "#fbf3e2", ink: "#4a2a6b", accent: "#8a5a12", side: { background: "#fbf3e2", ink: "#4a2a6b" } }, decor: { kind: "cards", outer: "#4a2a6b", tones: ["#e3b23c"] } },
  { key: "oaxaca-stripes", name: "Oaxaca Stripes", group: "shapes", region: "americas", ...BOLD, palette: { background: "#fff5e6", ink: "#2b5f75", accent: "#c73a6b" }, decor: { kind: "stripes", tones: ["#c73a6b", "#ffd23f", "#2b5f75"] } },
  { key: "napa-card", name: "Napa Card", group: "shapes", region: "americas", ...EDITORIAL, palette: { background: "#f7f2ea", ink: "#2d3b2d", accent: "#a0522d" }, decor: { kind: "card", outer: "#2d3b2d", tones: ["#a0522d"] } },
  { key: "bahia-bands", name: "Bahia Bands", group: "shapes", region: "americas", ...SCRIPT, palette: { background: "#fffbea", ink: "#004d40", accent: "#00796b" }, decor: { kind: "bands", tones: ["#00796b", "#ffca28"] } },
  { key: "mendoza-arch", name: "Mendoza Arch", group: "shapes", region: "americas", ...CLASSIC, palette: { background: "#f5e6d3", ink: "#3d0f1d", accent: "#8a2e3b" }, decor: { kind: "arch", outer: "#3d0f1d" } },
  { key: "new-york-frame", name: "New York Frame", group: "shapes", region: "americas", ...BOLD, palette: { background: "#ffffff", ink: "#111111", accent: "#e63946" }, decor: { kind: "frame", tones: ["#111111", "#e63946"] } },
  // Many colours in one design: waves, rainbows, mosaics, rings, corners, dots, three-colour bands, blocks
  { key: "tabarka-waves", name: "Tabarka Waves", group: "multi", region: "tunisia", ...MODERN, palette: { background: "#fbf7ee", ink: "#173d5c", accent: "#1f7a8c" }, decor: { kind: "waves", tones: ["#9fd3c7", "#1f7a8c", "#173d5c"] } },
  { key: "sahara-rainbow", name: "Sahara Rainbow", group: "multi", region: "tunisia", ...HERITAGE, palette: { background: "#fff8ec", ink: "#5a2a14", accent: "#c4622d" }, decor: { kind: "rainbow", tones: ["#8c2f1b", "#c4622d", "#e9a23b", "#f3d38b"] } },
  { key: "medina-mosaic", name: "Medina Mosaic", group: "multi", region: "tunisia", ...CLASSIC, palette: { background: "#fffdf6", ink: "#13395e", accent: "#1d6fa3" }, decor: { kind: "mosaic", tones: ["#1d6fa3", "#e2a529", "#2f8f6b", "#c2412d", "#13395e"] } },
  { key: "hammamet-dots", name: "Hammamet Dots", group: "multi", region: "tunisia", ...SCRIPT, palette: { background: "#fff9f0", ink: "#3b2a4a", accent: "#d8573b" }, decor: { kind: "dots", tones: ["#d8573b", "#f2b134", "#3fa7a0", "#6a4c93"] } },
  { key: "tunis-blocks", name: "Tunis Blocks", group: "multi", region: "tunisia", ...BOLD, palette: { background: "#ffffff", ink: "#1b2b3a", accent: "#c8102e", side: { background: "#ffffff", ink: "#1b2b3a" } }, decor: { kind: "blocks", tones: ["#1d6fa3", "#c8102e", "#e2a529"] } },
  { key: "olive-rings", name: "Olive Grove Rings", group: "multi", region: "tunisia", ...MINIMAL, palette: { background: "#f6f3e7", ink: "#24391f", accent: "#5f8a3a" }, decor: { kind: "rings", tones: ["#5f8a3a", "#a7c068", "#d9b44a", "#24391f"] } },
  { key: "riviera-waves", name: "Riviera Waves", group: "multi", region: "mediterranean", ...EDITORIAL, palette: { background: "#ffffff", ink: "#0d3b66", accent: "#ee964b" }, decor: { kind: "waves", tones: ["#faf0ca", "#f4d35e", "#ee964b"] } },
  { key: "sicily-mosaic", name: "Sicily Majolica", group: "multi", region: "mediterranean", ...CLASSIC, palette: { background: "#fffaf0", ink: "#163a70", accent: "#d9a21b" }, decor: { kind: "mosaic", tones: ["#163a70", "#d9a21b", "#2c8c5a", "#e4572e"] } },
  { key: "crete-rainbow", name: "Crete Sunset", group: "multi", region: "mediterranean", ...MODERN, palette: { background: "#fffaf2", ink: "#3a1f4a", accent: "#e8613c" }, decor: { kind: "rainbow", tones: ["#3a1f4a", "#b5325a", "#e8613c", "#f5b640"] } },
  { key: "malta-corners", name: "Malta Corners", group: "multi", region: "mediterranean", ...HERITAGE, palette: { background: "#fbf5e8", ink: "#3d2c1e", accent: "#b23a3a" }, decor: { kind: "corners", tones: ["#b23a3a", "#e0a43a", "#2f6f8f", "#4f7d3a"] } },
  { key: "rome-tricolour", name: "Roma Tricolore", group: "multi", region: "europe", ...EDITORIAL, palette: { background: "#fffdf7", ink: "#1f2a1f", accent: "#c8102e" }, decor: { kind: "tricolour", tones: ["#008c45", "#f4f5f0", "#cd212a"] } },
  { key: "paris-tricolour", name: "Paris Tricolore", group: "multi", region: "europe", ...CLASSIC, palette: { background: "#ffffff", ink: "#1a2340", accent: "#ef4135" }, decor: { kind: "tricolour", tones: ["#0055a4", "#ffffff", "#ef4135"] } },
  { key: "berlin-blocks", name: "Berlin Blocks", group: "multi", region: "europe", ...BOLD, palette: { background: "#ffffff", ink: "#111111", accent: "#dd0000", side: { background: "#ffffff", ink: "#111111" } }, decor: { kind: "blocks", tones: ["#111111", "#dd0000", "#ffce00"] } },
  { key: "amsterdam-dots", name: "Amsterdam Dots", group: "multi", region: "europe", ...MINIMAL, palette: { background: "#ffffff", ink: "#21468b", accent: "#f36c21" }, decor: { kind: "dots", tones: ["#21468b", "#f36c21", "#ae1c28", "#8fb8de"] } },
  { key: "barcelona-mosaic", name: "Barcelona Trencadís", group: "multi", region: "europe", ...MODERN, palette: { background: "#fffbf3", ink: "#1e3a5f", accent: "#e94f37" }, decor: { kind: "mosaic", tones: ["#e94f37", "#f6bd60", "#3d8eb9", "#7bc47f", "#9b5de5"] } },
  { key: "stockholm-rings", name: "Stockholm Rings", group: "multi", region: "europe", ...MINIMAL, palette: { background: "#f7f9fb", ink: "#1f3044", accent: "#5b8fb9" }, decor: { kind: "rings", tones: ["#1f3044", "#5b8fb9", "#f2c14e", "#e8eef3"] } },
  { key: "cairo-rainbow", name: "Cairo Dusk", group: "multi", region: "middleEast", ...HERITAGE, palette: { background: "#fdf6e8", ink: "#2b1d0e", accent: "#c38d2c" }, decor: { kind: "rainbow", tones: ["#1b3a5c", "#2f6f8f", "#c38d2c", "#e8c77a"] } },
  { key: "muscat-waves", name: "Muscat Waves", group: "multi", region: "middleEast", ...CLASSIC, palette: { background: "#fffaf2", ink: "#123b4a", accent: "#c0392b" }, decor: { kind: "waves", tones: ["#e9d8a6", "#94d2bd", "#0a9396"] } },
  { key: "beirut-corners", name: "Beirut Corners", group: "multi", region: "middleEast", ...EDITORIAL, palette: { background: "#ffffff", ink: "#1d3b2a", accent: "#c8102e" }, decor: { kind: "corners", tones: ["#c8102e", "#1d7a46", "#e0a43a"] } },
  { key: "fez-mosaic", name: "Fez Zellige", group: "multi", region: "africa", ...HERITAGE, palette: { background: "#fdf8ee", ink: "#0f3d3e", accent: "#1a7f7a" }, decor: { kind: "mosaic", tones: ["#1a7f7a", "#e3b448", "#b5452c", "#0f3d3e", "#f2e3c6"] } },
  { key: "lagos-blocks", name: "Lagos Blocks", group: "multi", region: "africa", ...BOLD, palette: { background: "#fffdf5", ink: "#1a1a1a", accent: "#008751", side: { background: "#fffdf5", ink: "#1a1a1a" } }, decor: { kind: "blocks", tones: ["#008751", "#f2a900", "#d03a2b"] } },
  { key: "nairobi-waves", name: "Nairobi Savanna", group: "multi", region: "africa", ...MODERN, palette: { background: "#fff9ef", ink: "#2e1f12", accent: "#c4572b" }, decor: { kind: "waves", tones: ["#f4c95d", "#dd7230", "#854d27"] } },
  { key: "cape-dots", name: "Cape Town Dots", group: "multi", region: "africa", ...SCRIPT, palette: { background: "#ffffff", ink: "#002395", accent: "#de3831" }, decor: { kind: "dots", tones: ["#007a4d", "#ffb612", "#de3831", "#002395"] } },
  { key: "addis-rainbow", name: "Addis Rainbow", group: "multi", region: "africa", ...CLASSIC, palette: { background: "#fffaf0", ink: "#2b2b1f", accent: "#078930" }, decor: { kind: "rainbow", tones: ["#078930", "#fcdd09", "#da121a"] } },
  { key: "tokyo-rings", name: "Tokyo Rings", group: "multi", region: "asia", ...MINIMAL, palette: { background: "#fbf8f3", ink: "#22223b", accent: "#e63946" }, decor: { kind: "rings", tones: ["#e63946", "#f1a7a9", "#22223b"] } },
  { key: "kyoto-waves", name: "Kyoto Waves", group: "multi", region: "asia", ...EDITORIAL, palette: { background: "#f8f4ec", ink: "#1b2a41", accent: "#c0392b" }, decor: { kind: "waves", tones: ["#cfd8e3", "#6b8fb3", "#1b2a41"] } },
  { key: "mumbai-mosaic", name: "Mumbai Market", group: "multi", region: "asia", ...BOLD, palette: { background: "#fffaf0", ink: "#3d0c4f", accent: "#ff6b35" }, decor: { kind: "mosaic", tones: ["#ff6b35", "#f7c548", "#00a6a6", "#e4007c", "#3d0c4f"] } },
  { key: "seoul-dots", name: "Seoul Dots", group: "multi", region: "asia", ...MODERN, palette: { background: "#ffffff", ink: "#1f2b5b", accent: "#d6336c" }, decor: { kind: "dots", tones: ["#d6336c", "#4dabf7", "#ffd43b", "#69db7c"] } },
  { key: "bali-rainbow", name: "Bali Sunrise", group: "multi", region: "asia", ...SCRIPT, palette: { background: "#fffaf3", ink: "#3b2a1a", accent: "#e76f51" }, decor: { kind: "rainbow", tones: ["#264653", "#2a9d8f", "#e9c46a", "#f4a261", "#e76f51"] } },
  { key: "hong-kong-corners", name: "Hong Kong Neon", group: "multi", region: "asia", ...BOLD, palette: { background: "#111118", ink: "#f5f5f5", accent: "#ff3c78" }, decor: { kind: "corners", tones: ["#ff3c78", "#00e0ff", "#ffe600", "#8a5cff"] } },
  { key: "rio-waves", name: "Rio Waves", group: "multi", region: "americas", ...SCRIPT, palette: { background: "#fffef6", ink: "#003b2f", accent: "#009c3b" }, decor: { kind: "waves", tones: ["#ffdf00", "#009c3b", "#002776"] } },
  { key: "mexico-mosaic", name: "Talavera", group: "multi", region: "americas", ...CLASSIC, palette: { background: "#ffffff", ink: "#1b3a8a", accent: "#e8a33d" }, decor: { kind: "mosaic", tones: ["#1b3a8a", "#e8a33d", "#2f9e6f", "#d1495b"] } },
  { key: "havana-blocks", name: "Havana Blocks", group: "multi", region: "americas", ...EDITORIAL, palette: { background: "#fffaf0", ink: "#3a2618", accent: "#e76f51", side: { background: "#fffaf0", ink: "#3a2618" } }, decor: { kind: "blocks", tones: ["#2a9d8f", "#e76f51", "#f4a261"] } },
  { key: "california-rainbow", name: "California Sun", group: "multi", region: "americas", ...MODERN, palette: { background: "#fffdf8", ink: "#2b2d42", accent: "#ef8354" }, decor: { kind: "rainbow", tones: ["#ef476f", "#ffd166", "#06d6a0", "#118ab2"] } },
  { key: "andes-corners", name: "Andes Weave", group: "multi", region: "americas", ...HERITAGE, palette: { background: "#fdf7ee", ink: "#3a1f1a", accent: "#c0392b" }, decor: { kind: "corners", tones: ["#c0392b", "#f39c12", "#16a085", "#8e44ad"] } },
  { key: "toronto-tricolour", name: "Toronto Bands", group: "multi", region: "americas", ...MINIMAL, palette: { background: "#ffffff", ink: "#222222", accent: "#d52b1e" }, decor: { kind: "tricolour", tones: ["#d52b1e", "#ffffff", "#d52b1e"] } },
  { key: "tunis-tricolour", name: "Carthage Bands", group: "multi", region: "tunisia", ...CLASSIC, palette: { background: "#fffdf7", ink: "#2a1a10", accent: "#c8102e" }, decor: { kind: "tricolour", tones: ["#c8102e", "#e9c46a", "#1d6fa3"] } },
  { key: "patagonia", name: "Patagonia", group: "dark", region: "americas", ...HERITAGE, palette: { background: "#1f3340", ink: "#eef2f0", accent: "#9cc3c9" } },

  // Tunisia
  style("kelibia", "Kelibia", "tunisia", DECO, ["#f4f8fb", "#0b3c5d", "#1f78b4"], d("header", ["#0b3c5d", "#7fb8dd"]), "lt"),
  style("tataouine", "Tataouine", "tunisia", POSTER, ["#f1dfc4", "#5a2d14", "#c0562a"], d("footer", ["#c0562a", "#5a2d14"]), "ct+"),
  style("testour", "Testour", "tunisia", APOTHECARY, ["#fbf6ec", "#3c2a1e", "#a0522d"], d("frames", ["#a0522d", "#d9b38c"]), "cn"),
  style("ain-draham", "Ain Draham", "tunisia", FARM, ["#eef4e8", "#1f3d23", "#4f7a32"], d("olives", ["#4f7a32", "#2b2b2b", "#6b4f2a"])),
  style("yasmine", "Yasmine", "tunisia", ROUND, ["#ffffff", "#0e4d64", "#e07b2a"], d("sidebar", ["#0e4d64", "#f2994a"]), "lt"),
  style("salakta", "Salakta", "tunisia", LUXE, ["#0d2233", "#f4ecd8", "#d4af6a"], d("pinstripes", ["#d4af6a", "#8a7448"]), "cb-"),
  style("ghar-el-melh", "Ghar El Melh", "tunisia", SWISS, ["#ffffff", "#111111", "#d7263d"], d("sidebar", ["#d7263d"]), "ln"),
  style("korba", "Korba", "tunisia", MAGAZINE, ["#fff8ee", "#173f5f", "#20639b"], d("diamond", ["#20639b", "#3caea3"])),
  style("gafsa", "Gafsa", "tunisia", CONDENSED, ["#2b1d14", "#f3e3c3", "#e0a458"], d("header", ["#e0a458", "#8c5a2b"]), "rt"),
  style("sousse-oval", "Sousse", "tunisia", ELEGANT, ["#fffaf1", "#203a43", "#b08d57"], d("oval", ["#b08d57"], "#203a43")),
  style("zaghouan", "Zaghouan", "tunisia", RETRO, ["#f7efe2", "#41291b", "#a23e2b"], d("frames", ["#a23e2b", "#41291b"]), "ct+"),
  style("bulla-regia", "Bulla Regia", "tunisia", FASHION, ["#e9f2f0", "#123b36", "#c0634b"], undefined, "lt-"),
  style("douz", "Douz", "tunisia", DECO, ["#b3532a", "#fff4e2", "#ffd59e"], d("diamond", ["#ffd59e", "#fff4e2"])),
  style("chebba", "Chebba", "tunisia", ROUND, ["#f9fbff", "#1a2a6c", "#c98a06"], d("olives", ["#3f7d20", "#1a2a6c", "#5a4630"]), "cn"),
  style("matmata", "Matmata", "tunisia", POSTER, ["#efe1c6", "#3a2414", "#b5652b", "#3a2414", "#efe1c6"], undefined, "lb"),
  style("thysdrus", "Thysdrus", "tunisia", APOTHECARY, ["#f5ecd9", "#3b2b1c", "#8b6b3d"], d("oval", ["#3b2b1c"], "#8b6b3d")),
  style("mahres", "Mahrès", "tunisia", SWISS, ["#e8f1f2", "#0b3954", "#087e8b"], d("footer", ["#087e8b", "#0b3954"]), "lt+"),
  style("tunis-medina", "Tunis Medina", "tunisia", LUXE, ["#f8f3ea", "#1d3557", "#a8841c"], d("frames", ["#c9a227", "#1d3557"]), "cb"),
  style("siliana", "Siliana", "tunisia", MAGAZINE, ["#1e3a2b", "#f1ead8", "#c9b26b"], d("sidebar", ["#c9b26b", "#f1ead8"]), "lt"),

  // Mediterranean
  style("kalamata", "Kalamata", "mediterranean", DECO, ["#2c1e3d", "#f3ebf7", "#b88bd6"], d("pinstripes", ["#b88bd6", "#6c4f8a"]), "ct"),
  style("jaen", "Jaén", "mediterranean", CONDENSED, ["#fffaf0", "#2e4a1f", "#6a8d2f"], d("olives", ["#6a8d2f", "#2a2a2a", "#5c4326"]), "cn"),
  style("liguria", "Liguria", "mediterranean", FASHION, ["#f6fbfd", "#0f4c75", "#3282b8"], d("header", ["#3282b8", "#bbe1fa"]), "lt"),
  style("alentejo", "Alentejo", "mediterranean", RETRO, ["#fbf3e4", "#3d2b1f", "#c56b2c"], d("sidebar", ["#c56b2c", "#e8b04b"]), "lt"),
  style("naxos", "Naxos", "mediterranean", ROUND, ["#ffffff", "#0d47a1", "#1e88e5"], d("diamond", ["#1e88e5", "#90caf9"])),
  style("heraklion", "Heraklion", "mediterranean", ELEGANT, ["#f7f4ec", "#2a3d2f", "#7c9a5d"], d("frames", ["#7c9a5d", "#2a3d2f"]), "cb"),
  style("bari", "Bari", "mediterranean", APOTHECARY, ["#fdf7ea", "#4a3520", "#9b7a3b"], d("oval", ["#9b7a3b"], "#4a3520")),
  style("palermo", "Palermo", "mediterranean", POSTER, ["#ffde59", "#1d1d1d", "#b81d1d"], d("footer", ["#d62828", "#1d1d1d"]), "lt+"),
  style("mallorca", "Mallorca", "mediterranean", SWISS, ["#fafafa", "#1b1b1b", "#e06a00"], d("sidebar", ["#ff7f11"]), "rt"),
  style("paphos", "Paphos", "mediterranean", MAGAZINE, ["#fff9f0", "#7b3e19", "#c0812f"], d("pinstripes", ["#7b3e19", "#e3a857"]), "ln"),
  style("split", "Split", "mediterranean", LUXE, ["#0c2340", "#eef2f6", "#9ec1e0"], d("header", ["#9ec1e0", "#ffffff"]), "ct-"),
  style("lesbos", "Lesbos", "mediterranean", FARM, ["#f2f5ea", "#29402b", "#5f7f35"], undefined, "lt"),
  style("corsica", "Corsica", "mediterranean", CONDENSED, ["#1b1b1b", "#f2f2f2", "#ef5361"], d("frames", ["#e63946", "#f2f2f2"]), "cb"),
  style("sardinia", "Sardinia", "mediterranean", ROUND, ["#fff6e9", "#004e64", "#d9540f"], d("header", ["#f26419", "#004e64"]), "cn+"),
  style("luberon", "Luberon", "mediterranean", DECO, ["#efe9f4", "#3f2d56", "#7a569e"], d("olives", ["#5e7d3a", "#3f2d56", "#6b5034"])),
  style("positano", "Positano", "mediterranean", FASHION, ["#fffbe6", "#1f3b73", "#b8860b", "#1f3b73", "#fffbe6"], undefined, "lt"),
  style("chianti", "Chianti", "mediterranean", ELEGANT, ["#f8f1e7", "#5b1d1d", "#a3772f"], d("oval", ["#a3772f"], "#5b1d1d")),
  style("sparta", "Sparta", "mediterranean", RETRO, ["#14213d", "#f5efe0", "#fca311"], d("diamond", ["#fca311", "#e5e5e5"])),
  style("cordoba", "Córdoba", "mediterranean", MAGAZINE, ["#fdf3ec", "#7a1f1f", "#c8553d"], d("sidebar", ["#7a1f1f", "#c8553d"]), "lb"),

  // Europe
  style("bordeaux", "Bordeaux", "europe", LUXE, ["#4a0e1f", "#f6ead8", "#d4a95a"], d("frames", ["#d4a95a", "#8c5a3a"])),
  style("zurich", "Zürich", "europe", SWISS, ["#ffffff", "#000000", "#e30613"], d("header", ["#e30613"]), "lt"),
  style("bruges", "Bruges", "europe", APOTHECARY, ["#f3efe6", "#2b2a28", "#7d5a3c"], d("pinstripes", ["#7d5a3c", "#b08b63"]), "ct"),
  style("porto", "Porto", "europe", DECO, ["#f2f6fb", "#16325c", "#2d6fb7"], d("diamond", ["#2d6fb7", "#16325c"]), "cn"),
  style("aarhus", "Aarhus", "europe", ROUND, ["#f7f7f2", "#22333b", "#9a7b56"], undefined, "lt-"),
  style("graz", "Graz", "europe", ELEGANT, ["#fffdf6", "#1d1d1d", "#b8860b"], d("oval", ["#b8860b"], "#1d1d1d")),
  style("hamburg", "Hamburg", "europe", POSTER, ["#111111", "#f1f1f1", "#ffcc00"], d("sidebar", ["#ffcc00", "#f1f1f1"]), "lt"),
  style("amsterdam", "Amsterdam", "europe", CONDENSED, ["#fff4e6", "#1d3557", "#d2573a"], d("header", ["#e76f51", "#1d3557"]), "rt"),
  style("lyon", "Lyon", "europe", FASHION, ["#fdf6f0", "#2b2b2b", "#a86b6b"], d("frames", ["#c9a0a0", "#2b2b2b"]), "cn"),
  style("edinburgh", "Edinburgh", "europe", RETRO, ["#1f3b2d", "#f3ead7", "#c9a35b"], d("pinstripes", ["#c9a35b", "#7f6a3c"]), "cb"),
  style("prague", "Prague", "europe", MAGAZINE, ["#f6f1ea", "#3d1f2b", "#9e2a2b"], d("footer", ["#9e2a2b", "#3d1f2b"]), "lt"),
  style("stockholm", "Stockholm", "europe", ROUND, ["#eaf2f8", "#1c3d5a", "#a8791a"], d("footer", ["#1c3d5a", "#f4c542"]), "ct+"),
  style("salzburg", "Salzburg", "europe", APOTHECARY, ["#fbfaf5", "#26313b", "#a3863c"], d("frames", ["#26313b", "#a3863c"]), "cb+"),
  style("antwerp", "Antwerp", "europe", LUXE, ["#f4f1ec", "#111111", "#8a7a5c"], undefined, "ln"),
  style("geneva", "Geneva", "europe", SWISS, ["#f1f1f1", "#1a1a1a", "#0057b8"], d("pinstripes", ["#0057b8", "#1a1a1a"]), "rt"),
  style("lisboa", "Lisboa", "europe", POSTER, ["#f9e7c7", "#16324f", "#c23a4c"], d("diamond", ["#d1495b", "#16324f"]), "ct"),
  style("beaune", "Beaune", "europe", ELEGANT, ["#6b1e2e", "#f9eee2", "#e7c08a"], d("olives", ["#e7c08a", "#f9eee2", "#c9a06b"])),
  style("munich", "Munich", "europe", FARM, ["#f4f8ff", "#1e3a5f", "#2f74c0"], d("header", ["#4a90d9", "#1e3a5f"]), "ct"),
  style("luxembourg", "Luxembourg", "europe", DECO, ["#ffffff", "#002b49", "#0086c0", "#002b49", "#ffffff"], undefined, "lt"),

  // Middle East
  style("ayvalik", "Ayvalık", "middleEast", CONDENSED, ["#f8f6ee", "#2e3b1f", "#6a7d22"], d("olives", ["#7a8f2c", "#2e2e2e", "#5a4428"]), "cn"),
  style("izmir", "İzmir", "middleEast", ROUND, ["#ffffff", "#0a3d62", "#d4432e"], d("sidebar", ["#e55039", "#0a3d62"]), "lt"),
  style("edremit", "Edremit", "middleEast", APOTHECARY, ["#f6f0e2", "#33402b", "#6e7c3e"], d("frames", ["#7e8c4b", "#33402b"])),
  style("salalah", "Salalah", "middleEast", LUXE, ["#0b3d2e", "#eef5ee", "#c9b458"], d("diamond", ["#c9b458", "#eef5ee"])),
  style("manama", "Manama", "middleEast", FASHION, ["#fbf7f2", "#7a1d2b", "#a8743f"], d("header", ["#7a1d2b", "#c38d5c"]), "rt"),
  style("sur", "Sur", "middleEast", DECO, ["#f4efe6", "#5a1a1a", "#9c7030"], d("oval", ["#b8873b"], "#5a1a1a")),
  style("wadi-rum", "Wadi Rum", "middleEast", RETRO, ["#f2d7c4", "#4a2417", "#9a4526"], d("footer", ["#a4502d", "#4a2417"]), "cb"),
  style("bekaa", "Bekaa", "middleEast", ELEGANT, ["#fbf9f1", "#2f3e23", "#6f7f3c"], d("olives", ["#93a35c", "#2f3e23", "#6b5638"]), "cn"),
  style("bosphorus", "Bosphorus", "middleEast", SWISS, ["#ffffff", "#0b1f3a", "#e30a17"], d("footer", ["#e30a17"]), "lt"),
  style("cappadocia", "Cappadocia", "middleEast", POSTER, ["#f6e3d3", "#4b2c20", "#b8592e"], d("sidebar", ["#d9774b", "#4b2c20"]), "lb+"),
  style("abu-dhabi", "Abu Dhabi", "middleEast", MAGAZINE, ["#111111", "#f5f0e6", "#d4af37"], d("pinstripes", ["#d4af37", "#8c7322"]), "ct"),
  style("doha", "Doha", "middleEast", CONDENSED, ["#f9f5f6", "#6b1d3a", "#a3485e"], d("header", ["#6b1d3a", "#a3485e"]), "lt"),
  style("aqaba", "Aqaba", "middleEast", ROUND, ["#e8f6f8", "#05445e", "#127a91"], d("diamond", ["#189ab4", "#75e6da"]), "cn"),
  style("nizwa", "Nizwa", "middleEast", APOTHECARY, ["#efe3cf", "#3f2a1d", "#8a5c24"], undefined, "lt"),
  style("bodrum", "Bodrum", "middleEast", FARM, ["#ffffff", "#1b4f72", "#2e86c1"], d("frames", ["#2e86c1", "#aed6f1"]), "ct"),
  style("riyadh", "Riyadh", "middleEast", LUXE, ["#f6f1e6", "#14452f", "#9c7f45"], d("sidebar", ["#14452f", "#b89b5e"]), "rb"),
  style("byblos", "Byblos", "middleEast", DECO, ["#1c2b39", "#eff3f6", "#d9a05b"], d("frames", ["#d9a05b", "#eff3f6"]), "cn"),
  style("sharjah", "Sharjah", "middleEast", FASHION, ["#f8f4ef", "#2a2a72", "#0077c2", "#2a2a72", "#f8f4ef"], undefined, "lt"),
  style("antalya", "Antalya", "middleEast", ELEGANT, ["#fff8ef", "#7c2d12", "#c2410c"], d("header", ["#ea580c", "#7c2d12"]), "ct"),

  // Africa
  style("chefchaouen", "Chefchaouen", "africa", ROUND, ["#eaf3fb", "#1b3f8b", "#2f6fdc"], d("frames", ["#4f86f7", "#1b3f8b"]), "cn"),
  style("essaouira", "Essaouira", "africa", DECO, ["#ffffff", "#0b4f6c", "#14964a"], d("sidebar", ["#0b4f6c", "#20bf55"]), "lt"),
  style("siwa", "Siwa", "africa", APOTHECARY, ["#f3e9d2", "#3e3222", "#6a7f2c"], d("olives", ["#88a03d", "#3e3222", "#6f5a3a"])),
  style("stellenbosch", "Stellenbosch", "africa", LUXE, ["#2b0f1a", "#f7ede2", "#c08552"], d("pinstripes", ["#c08552", "#7d4f33"]), "cb"),
  style("ouarzazate", "Ouarzazate", "africa", POSTER, ["#c1440e", "#fff3e0", "#ffd166"], d("diamond", ["#ffd166", "#fff3e0"])),
  style("rabat", "Rabat", "africa", ELEGANT, ["#fdf6e9", "#0f4c5c", "#a8782e"], d("oval", ["#c8963e"], "#0f4c5c")),
  style("pemba", "Pemba", "africa", FASHION, ["#fff8ec", "#1d4e5f", "#c4702a"], d("header", ["#1d4e5f", "#e28f41"]), "lt"),
  style("saint-louis", "Saint-Louis", "africa", CONDENSED, ["#ffffff", "#1a1a1a", "#00853f"], d("footer", ["#00853f", "#fdef42"]), "lt+"),
  style("kigali", "Kigali", "africa", ROUND, ["#f6fbf4", "#20603d", "#00a1de"], d("header", ["#20603d", "#fad201"]), "cn"),
  style("kumasi", "Kumasi", "africa", RETRO, ["#fff6df", "#2c1810", "#ce1126"], d("frames", ["#ce1126", "#006b3f"])),
  style("alexandria", "Alexandria", "africa", MAGAZINE, ["#f2ece1", "#1f2a44", "#94702c"], d("sidebar", ["#1f2a44", "#b48a3c"]), "ln"),
  style("luxor", "Luxor", "africa", DECO, ["#1b1b2f", "#f5e6c8", "#d4a645"], d("diamond", ["#d4a645", "#f5e6c8"])),
  style("windhoek", "Windhoek", "africa", SWISS, ["#f4e4d0", "#3b2416", "#b84a00"], d("sidebar", ["#d35400"]), "rt"),
  style("tangier", "Tangier", "africa", FARM, ["#fbfbf5", "#284b3c", "#c9603f"], d("footer", ["#284b3c", "#e07a5f"]), "ct"),
  style("agadir", "Agadir", "africa", CONDENSED, ["#0f3b4c", "#f2f2ea", "#f2a65a"], undefined, "lb"),
  style("meknes", "Meknès", "africa", APOTHECARY, ["#f7f2e8", "#4a2f1b", "#5c7a1e"], d("frames", ["#6b8e23", "#4a2f1b"]), "cn"),
  style("kalahari", "Kalahari", "africa", POSTER, ["#f2c57c", "#3b1f0e", "#7f3b08", "#3b1f0e", "#f2c57c"], undefined, "lt"),
  style("mombasa", "Mombasa", "africa", ROUND, ["#fffaf2", "#0d5c63", "#d9731f"], d("olives", ["#44a1a0", "#f28f3b", "#0d5c63"])),
  style("giza", "Giza", "africa", LUXE, ["#f6efe0", "#1e1e1e", "#8c6824"], d("oval", ["#1e1e1e"], "#a67c2e")),

  // Asia
  style("shodoshima", "Shōdoshima", "asia", ROUND, ["#f6faf3", "#294b29", "#5f7a4b"], d("olives", ["#789461", "#294b29", "#50623a"])),
  style("jeju", "Jeju", "asia", ELEGANT, ["#f2f7f9", "#16324f", "#d9661f"], d("frames", ["#ff8c42", "#16324f"]), "cn"),
  style("hoi-an", "Hội An", "asia", RETRO, ["#fff3d6", "#5b2c06", "#b8731a"], d("header", ["#e5a823", "#5b2c06"]), "ct"),
  style("gion", "Gion", "asia", SWISS, ["#ffffff", "#1b1b1b", "#bc002d"], d("sidebar", ["#bc002d"]), "lt"),
  style("singapore", "Singapore", "asia", FASHION, ["#f0f7f4", "#0b3d2e", "#d63f27"], d("header", ["#0b3d2e", "#e94f37"]), "rt"),
  style("osaka", "Osaka", "asia", POSTER, ["#fff200", "#111111", "#c4001f"], d("footer", ["#111111", "#e4002b"]), "lt+"),
  style("hue", "Huế", "asia", CONDENSED, ["#1f1f1f", "#f7f3e8", "#ffcd00"], d("pinstripes", ["#da251d", "#ffcd00"]), "ct"),
  style("busan", "Busan", "asia", DECO, ["#eef4fb", "#0b2545", "#13315c"], d("diamond", ["#13315c", "#8da9c4"]), "cn"),
  style("chiang-mai", "Chiang Mai", "asia", APOTHECARY, ["#f5ecdf", "#3a2618", "#9c5418"], d("frames", ["#b5651d", "#3a2618"])),
  style("kochi", "Kochi", "asia", LUXE, ["#0f3d2e", "#f4f1de", "#e0b85a"], d("olives", ["#e0b85a", "#f4f1de", "#a3c585"])),
  style("taipei", "Taipei", "asia", MAGAZINE, ["#ffffff", "#222222", "#00878a"], d("sidebar", ["#00a6a6", "#222222"]), "lt"),
  style("ubud", "Ubud", "asia", FARM, ["#f3f7ec", "#2d4a22", "#5a8a2a"], d("header", ["#2d4a22", "#a7c957"]), "cn"),
  style("udaipur", "Udaipur", "asia", DECO, ["#f8e1e7", "#5c1a33", "#a83656"], d("oval", ["#5c1a33"], "#c84b6b")),
  style("hokkaido", "Hokkaido", "asia", ROUND, ["#f9fbfd", "#2b3a55", "#b55a5a"], undefined, "lt-"),
  style("kathmandu", "Kathmandu", "asia", RETRO, ["#7c1d1d", "#fdf3e1", "#f2b134"], d("frames", ["#f2b134", "#fdf3e1"]), "cb"),
  style("suzhou", "Suzhou", "asia", ELEGANT, ["#111111", "#f7f1e3", "#c9a227"], d("diamond", ["#c9a227", "#f7f1e3"])),
  style("manila", "Manila", "asia", CONDENSED, ["#fffaf0", "#0038a8", "#ce1126"], d("footer", ["#0038a8", "#fcd116"]), "rt"),
  style("colombo", "Colombo", "asia", APOTHECARY, ["#fbf7ee", "#5a2a27", "#a8661c", "#5a2a27", "#fbf7ee"], undefined, "lt"),

  // Oceania
  style("sydney", "Sydney", "oceania", ROUND, ["#f3f8fc", "#0b3954", "#e0474c"], d("header", ["#0b3954", "#ff5a5f"]), "lt"),
  style("barossa", "Barossa", "oceania", LUXE, ["#3c0d19", "#f8eee4", "#d9a066"], d("pinstripes", ["#d9a066", "#8f5b3a"]), "cb"),
  style("hobart", "Hobart", "oceania", APOTHECARY, ["#eef2ee", "#203024", "#55704a"], d("frames", ["#6d8a5c", "#203024"])),
  style("auckland", "Auckland", "oceania", SWISS, ["#ffffff", "#101010", "#00838c"], d("sidebar", ["#00a3ad"]), "lt"),
  style("melbourne", "Melbourne", "oceania", MAGAZINE, ["#f4f1ec", "#1d1d1d", "#a85d47"], d("footer", ["#1d1d1d", "#c97b63"]), "rt"),
  style("margaret-river", "Margaret River", "oceania", ELEGANT, ["#f9f5ec", "#2f3e2f", "#7c6c40"], d("olives", ["#6a7f4f", "#2f3e2f", "#7a6240"])),
  style("byron-bay", "Byron Bay", "oceania", POSTER, ["#ffe8cc", "#003049", "#c45f00"], d("header", ["#f77f00", "#003049"]), "ct+"),
  style("queenstown", "Queenstown", "oceania", DECO, ["#0b2027", "#eaf4f4", "#70a9a1"], d("diamond", ["#70a9a1", "#eaf4f4"])),
  style("adelaide", "Adelaide", "oceania", FASHION, ["#fffaf5", "#5e2129", "#a8603f"], undefined, "lt"),
  style("perth", "Perth", "oceania", CONDENSED, ["#fefcf3", "#264653", "#b07714"], d("sidebar", ["#264653", "#e9c46a"]), "lt+"),
  style("fiji", "Fiji", "oceania", ROUND, ["#e6fbf9", "#03565f", "#d9603a"], d("olives", ["#2a9d8f", "#ff7f50", "#03565f"])),
  style("tasmania", "Tasmania", "oceania", RETRO, ["#f2efe6", "#2a3b2a", "#b5482a"], d("oval", ["#b5482a"], "#2a3b2a")),
  style("canberra", "Canberra", "oceania", LUXE, ["#f8f8f4", "#1c2541", "#3a506b"], d("frames", ["#3a506b", "#1c2541"]), "cn"),
  style("wellington", "Wellington", "oceania", SWISS, ["#1c1c1c", "#f5f5f5", "#ffb703"], d("header", ["#ffb703"]), "lt"),
  style("uluru", "Uluru", "oceania", POSTER, ["#b84a1c", "#fff1e0", "#ffcf99"], d("footer", ["#ffcf99", "#fff1e0"]), "cb"),
  style("hunter-valley", "Hunter Valley", "oceania", APOTHECARY, ["#f7f1e6", "#3d1f1f", "#8c3b3b"], d("pinstripes", ["#8c3b3b", "#c29b6b"]), "ct"),
  style("noosa", "Noosa", "oceania", FARM, ["#fffdf6", "#22577a", "#2b8a8c"], d("header", ["#38a3a5", "#22577a"]), "cn"),
  style("rotorua", "Rotorua", "oceania", MAGAZINE, ["#f1f5f2", "#173b2f", "#4f7566", "#173b2f", "#f1f5f2"], undefined, "ln"),
  style("gold-coast", "Gold Coast", "oceania", DECO, ["#fffaf0", "#1a1a1a", "#a67c00"], d("sidebar", ["#d4a017", "#1a1a1a"]), "rt"),

  // Americas
  style("sonoma", "Sonoma", "americas", ELEGANT, ["#f7f3ea", "#3a2e1f", "#66712c"], d("olives", ["#7f8c3b", "#3a2e1f", "#5e4b2e"]), "cn"),
  style("brooklyn", "Brooklyn", "americas", POSTER, ["#1a1a1a", "#f2f2f2", "#ff6a26"], d("sidebar", ["#ff4f00", "#f2f2f2"]), "lt"),
  style("sao-paulo", "São Paulo", "americas", SWISS, ["#ffffff", "#002776", "#00873a"], d("header", ["#009c3b", "#ffdf00"]), "lt"),
  style("salta", "Salta", "americas", LUXE, ["#421420", "#f7ecdf", "#c99a5b"], d("frames", ["#c99a5b", "#f7ecdf"])),
  style("paso-robles", "Paso Robles", "americas", APOTHECARY, ["#f8f4eb", "#2c2a24", "#8b5e34"], d("pinstripes", ["#8b5e34", "#c2a27a"]), "ct"),
  style("puebla", "Puebla", "americas", RETRO, ["#fff1e6", "#4a1942", "#d1491f"], d("diamond", ["#e4572e", "#4a1942"])),
  style("medellin", "Medellín", "americas", ROUND, ["#fff8e7", "#0f4c81", "#c9731a"], d("header", ["#f9a03f", "#0f4c81"]), "ct"),
  style("austin", "Austin", "americas", CONDENSED, ["#f4efe6", "#2b2b2b", "#bf5700"], d("footer", ["#bf5700", "#2b2b2b"]), "lt"),
  style("ottawa", "Ottawa", "americas", FASHION, ["#f9f9f7", "#1f2937", "#b91c1c"], d("sidebar", ["#b91c1c", "#1f2937"]), "ln"),
  style("santiago", "Santiago", "americas", DECO, ["#0b1d3a", "#f2f4f8", "#ef6b61"], d("pinstripes", ["#d52b1e", "#f2f4f8"]), "cb"),
  style("cusco", "Cusco", "americas", MAGAZINE, ["#f7ecdd", "#3a1f12", "#b5451b"], d("frames", ["#b5451b", "#3a1f12"]), "cn"),
  style("vermont", "Vermont", "americas", FARM, ["#f5f7f0", "#203a2a", "#b44a2c"], d("oval", ["#b44a2c"], "#203a2a")),
  style("miami", "Miami", "americas", ROUND, ["#fff5f7", "#00587a", "#d63a6f"], d("footer", ["#ff6f91", "#00c2c7"]), "cn+"),
  style("montevideo", "Montevideo", "americas", ELEGANT, ["#fbfaf7", "#0d2c54", "#3f78c0"], undefined, "lt"),
  style("valparaiso", "Valparaíso", "americas", POSTER, ["#f9dc5c", "#1b1b1e", "#c4123a"], d("header", ["#ed254e", "#1b1b1e"]), "rt"),
  style("quebec", "Québec", "americas", APOTHECARY, ["#f4f0e6", "#14213d", "#003da5"], d("oval", ["#c9a227"], "#14213d")),
  style("bogota", "Bogotá", "americas", CONDENSED, ["#fffbea", "#1c1c3c", "#c8102e"], d("header", ["#fcd116", "#003893"]), "lt"),
  style("seattle", "Seattle", "americas", SWISS, ["#eef2f3", "#1e2d2f", "#4f6d7a"], d("sidebar", ["#4f6d7a"]), "lb-"),
  style("buenos-aires", "Buenos Aires", "americas", LUXE, ["#f7f5f0", "#111111", "#3f78b5", "#111111", "#f7f5f0"], undefined, "cn"),

  // Your photo: over the whole label, the front and the left side, the front, a window or a strip.
  style("kesra", "Kesra", "tunisia", CLASSIC, ["#fbf7ec", "#2a2318", "#8a6a2c"], ph("all", .9)),
  style("takrouna", "Takrouna", "tunisia", ELEGANT, ["#fffdf6", "#1f2a24", "#8a6a2c"], ph("all", .84), "cn"),
  style("midoun", "Midoun", "tunisia", MODERN, ["#10201a", "#f4f1e8", "#d6b45a"], ph("all", .78)),
  style("haouaria", "El Haouaria", "tunisia", POSTER, ["#111111", "#ffffff", "#ffcc33"], ph("front", .72), "lb"),
  style("ras-jebel", "Ras Jebel", "tunisia", SWISS, ["#ffffff", "#111111", "#c8102e"], ph("front", .9), "lt"),
  style("sbeitla", "Sbeitla", "tunisia", APOTHECARY, ["#f7f0e1", "#3b2b1c", "#8b6b3d"], ph("frontLeft", .9)),
  style("chania", "Chania", "mediterranean", FASHION, ["#ffffff", "#1c2f4a", "#3a6ea5"], ph("frontLeft", .88), "lt"),
  style("taormina", "Taormina", "mediterranean", LUXE, ["#0e1116", "#f3ede0", "#c9a96e"], ph("frontLeft", .78), "cb"),
  style("valencia", "Valencia", "mediterranean", ROUND, ["#fffaf2", "#3a2a1a", "#b8601a"], ph("window", 0, ["#d9731f"]), "ct"),
  style("nice", "Nice", "europe", MAGAZINE, ["#ffffff", "#1a1a1a", "#b5452c"], ph("window", 0, ["#1a1a1a"]), "lt"),
  style("kotor", "Kotor", "europe", DECO, ["#14202b", "#eef2f5", "#d4a95a"], ph("window", 0, ["#d4a95a"]), "cn"),
  style("sintra", "Sintra", "europe", RETRO, ["#f6efe2", "#3a1f12", "#b5451b"], ph("strip", 0, ["#b5451b"]), "ct"),
  style("rhodes", "Rhodes", "mediterranean", CONDENSED, ["#ffffff", "#0b3954", "#087e8b"], ph("strip", 0, ["#087e8b"]), "lt"),
  style("ghent", "Ghent", "europe", EDITORIAL, ["#f4f1ea", "#1d1d1d", "#8a5a2b"], ph("strip", 0), "cn"),
  style("hatta", "Hatta", "middleEast", FASHION, ["#2a1f1a", "#f6ede2", "#d9a066"], ph("all", .76), "cb"),
  style("ajloun", "Ajloun", "middleEast", HERITAGE, ["#f8f2e4", "#2f3e23", "#6f7f3c"], ph("front", .88), "ct-"),
  style("zagora", "Zagora", "africa", POSTER, ["#f3e1c7", "#4a2417", "#9a4526"], ph("window", 0, ["#4a2417"]), "lt+"),
  style("lamu", "Lamu", "africa", ROUND, ["#ffffff", "#0d5c63", "#c4601a"], ph("frontLeft", .9), "ct"),
  style("nara", "Nara", "asia", MINIMAL, ["#ffffff", "#222222", "#bc002d"], ph("window", 0), "cn"),
  style("da-lat", "Da Lat", "asia", ELEGANT, ["#0f1f1a", "#f1eee4", "#c9b26b"], ph("all", .76)),
  style("akaroa", "Akaroa", "oceania", FARM, ["#fffdf6", "#22577a", "#2b8a8c"], ph("strip", 0, ["#38a3a5"]), "ct"),
  style("fremantle", "Fremantle", "oceania", SWISS, ["#111111", "#ffffff", "#ffb703"], ph("front", .74), "lt"),
  style("carmel", "Carmel", "americas", LUXE, ["#fbf8f1", "#1c1c1c", "#8a7a5c"], ph("frontLeft", .9), "cn"),
  style("ushuaia", "Ushuaia", "americas", CONDENSED, ["#0b1d3a", "#f2f4f8", "#9ec1e0"], ph("all", .78), "lt"),
  style("cafayate", "Cafayate", "americas", RETRO, ["#fff1e6", "#4a1942", "#b83c18"], ph("window", 0, ["#d1491f"]), "cb"),
  style("tulum", "Tulum", "americas", FASHION, ["#fbf6ee", "#2b2b2b", "#8f5f38"], ph("front", .88), "ln"),
  style("capri", "Capri", "mediterranean", OUTLINE_BOLD, ["#111111", "#ffffff", "#ffcc33"], ph("all", .74), "cb+"),

  // Clear labels: no background, the oil and the bottle show through.
  style("nefta", "Nefta", "tunisia", CLASSIC, [CLEAR, "#1f1a12", "#6b4f1d"], undefined, "ct"),
  style("soliman", "Soliman", "tunisia", MINIMAL, [CLEAR, "#111111", "#111111"], undefined, "lt"),
  style("gabes", "Gabès", "tunisia", POSTER, [CLEAR, "#2b1a0e", "#8a3b12"], undefined, "lb+"),
  style("bastia", "Bastia", "mediterranean", ELEGANT, [CLEAR, "#1d2b22", "#5b6b2f"], d("pinstripes", ["#1d2b22", "#5b6b2f"]), "ct"),
  style("ronda", "Ronda", "mediterranean", APOTHECARY, [CLEAR, "#2b1d14", "#6b3a1f"], d("frames", ["#2b1d14", "#6b3a1f"])),
  style("girona", "Girona", "europe", SWISS, [CLEAR, "#0f0f0f", "#b81d1d"], d("sidebar", ["#0f0f0f"]), "lt"),
  style("hydra", "Hydra", "mediterranean", ROUND, [CLEAR, "#0d3b66", "#0d3b66"], d("olives", ["#3b5a1f", "#0d3b66", "#4a3a22"])),
  style("montreux", "Montreux", "europe", LUXE, [CLEAR, "#111111", "#5c4a2a"], d("header", ["#111111"]), "ct-"),
  style("ephesus", "Ephesus", "middleEast", DECO, [CLEAR, "#3b1f12", "#7a4a1a"], d("diamond", ["#3b1f12", "#7a4a1a"])),
  style("tiznit", "Tiznit", "africa", FARM, [CLEAR, "#2f3e23", "#4f6b2a"], undefined, "cn"),
  style("kyrenia", "Kyrenia", "mediterranean", MAGAZINE, [CLEAR, "#1f1f1f", "#7a1f1f"], d("footer", ["#1f1f1f"]), "lt"),
  style("kanazawa", "Kanazawa", "asia", MINIMAL, [CLEAR, "#222222", "#8a1c1c"], d("frames", ["#222222", "#8a1c1c"]), "cn"),
  style("nelson", "Nelson", "oceania", CONDENSED, [CLEAR, "#163020", "#2e5c3a"], undefined, "rt"),
  style("valletta", "Valletta", "mediterranean", OUTLINE_SERIF, [CLEAR, "#1d1d1d", "#6b4f1d"], undefined, "ct"),
  style("mykonos", "Mykonos", "mediterranean", OUTLINE_ROUND, [CLEAR, "#0d47a1", "#0d47a1"], d("olives", ["#3b5a1f", "#0d47a1", "#4a3a22"])),
  // Clear labels for dark glass: light inks that read against the dark green glass and the oil.
  style("douga-night", "Thugga Nights", "tunisia", CLASSIC, [CLEAR, "#f6efdc", "#e6c46a"], undefined, "ct"),
  style("tozeur-clear", "Chott el Djerid", "tunisia", MINIMAL, [CLEAR, "#ffffff", "#e9d8a6"], undefined, "lt"),
  style("santorini-clear", "Oia", "mediterranean", ELEGANT, [CLEAR, "#fbf6e9", "#f0c96a"], d("pinstripes", ["#f0c96a", "#fbf6e9"]), "ct"),
  style("porto-clear", "Douro", "europe", LUXE, [CLEAR, "#f7f1e3", "#d9b56b"], d("frames", ["#d9b56b", "#f7f1e3"])),
  style("kyoto-clear", "Arashiyama", "asia", MINIMAL, [CLEAR, "#ffffff", "#f4b6c8"], d("sakura", ["#f7c6d4", "#ffffff", "#e8dcc8"]), "cn"),
  style("napa-clear", "Calistoga", "americas", OUTLINE_SERIF, [CLEAR, "#fffaf0", "#e2c27a"], d("laurel", ["#e2c27a", "#c8a85a"])),

  // Outlined letters.
  style("matera", "Matera", "europe", OUTLINE_SERIF, ["#f6f1e7", "#2b2118", "#8a6a2c"], undefined, "ct"),
  style("asilah", "Asilah", "africa", OUTLINE_BOLD, ["#1b3f8b", "#ffffff", "#ffd166"], d("frames", ["#ffffff", "#ffd166"])),
  style("medenine", "Medenine", "tunisia", OUTLINE_BOLD, ["#b3401a", "#fff3e0", "#ffd166"], undefined, "lt+"),
  style("ostuni", "Ostuni", "mediterranean", OUTLINE_SERIF, ["#ffffff", "#1a1a1a", "#1a1a1a"], d("pinstripes", ["#1a1a1a", "#1a1a1a"]), "cb"),
  style("gozo", "Gozo", "mediterranean", OUTLINE_ROUND, ["#fff6e9", "#004e64", "#c4500f"], d("header", ["#004e64", "#d9540f"]), "lt"),
  style("brasov", "Brașov", "europe", OUTLINE_SERIF, ["#1f3b2d", "#f3ead7", "#c9a35b"], d("diamond", ["#c9a35b", "#f3ead7"])),
  style("tbilisi", "Tbilisi", "asia", OUTLINE_BOLD, ["#111111", "#f2f2f2", "#ff6a26"], d("sidebar", ["#ff4f00"]), "lt"),
  style("goa", "Goa", "asia", OUTLINE_ROUND, ["#fffaf0", "#5c1a33", "#a83656"], undefined, "cn"),
  style("sousse-outline", "Port El Kantaoui", "tunisia", OUTLINE_SERIF, ["#0e2a3f", "#f2e9d3", "#d1aa52"], d("frames", ["#d1aa52", "#f2e9d3"]), "cb"),
  style("broome", "Broome", "oceania", OUTLINE_BOLD, ["#f2c57c", "#3b1f0e", "#7f3b08"], d("footer", ["#7f3b08", "#3b1f0e"]), "lt"),

  // Country themes. Japan: cherry blossom, manga, ninja, waves.
  style("yoshino", "Yoshino Sakura", "asia", ELEGANT, ["#fff7f8", "#5a2a35", "#b0174f"], d("sakura", ["#f7b6c8", "#c2185b", "#5a3b2e"]), "cn"),
  style("hirosaki", "Hirosaki", "asia", ROUND, ["#fdf2f4", "#3a2430", "#a32a58"], d("sakura", ["#f4a6bd", "#ffffff", "#6b4a3a"]), "ct"),
  style("akihabara", "Akihabara Manga", "asia", OUTLINE_BOLD, ["#ffffff", "#111111", "#d0021b"], d("manga", ["#111111", "#e4002b"]), "ct+"),
  style("nakano", "Nakano", "asia", POSTER, ["#fff200", "#111111", "#b3001b"], d("manga", ["#111111", "#111111"]), "cn"),
  style("iga", "Iga Ninja", "asia", CONDENSED, ["#111111", "#f2f2f2", "#ff4d5a"], d("manga", ["#e63946", "#f2f2f2"]), "cb"),
  style("koka", "Kōka", "asia", DECO, ["#1a1a1a", "#efe6d8", "#e05a4a"], d("seigaiha", ["#2b2b2b", "#c0392b", "#3a3a3a", "#c0392b"])),
  style("kamakura", "Kamakura Waves", "asia", HERITAGE, ["#f8f4ec", "#1b2a41", "#2f5d8a"], d("seigaiha", ["#1b2a41", "#f8f4ec", "#6b8fb3", "#1b2a41"])),
  style("uji", "Uji", "asia", MINIMAL, ["#f3f6ee", "#2d3b22", "#4f6a32"], d("seigaiha", ["#5f7a3f", "#f3f6ee", "#a3b57a", "#5f7a3f"]), "cn"),
  style("jinhae", "Jinhae Blossom", "asia", MINIMAL, ["#ffffff", "#2b2b3a", "#c2255c"], d("sakura", ["#ffc2d4", "#d6336c", "#4a3b35"]), "ct"),
  style("jeonju", "Jeonju Lanterns", "asia", MINIMAL, ["#f7f4ee", "#22223b", "#c2255c"], d("lanterns", ["#d6336c", "#f2c14e", "#22223b"]), "ct"),
  style("lijiang", "Lijiang", "asia", CONDENSED, ["#fff8ef", "#3a0d0d", "#c8102e"], d("lanterns", ["#c8102e", "#d4a017", "#3a0d0d"]), "cn"),
  style("xian", "Xi'an", "asia", LUXE, ["#1a0a0a", "#f7e7c6", "#d4a017"], d("lanterns", ["#c8102e", "#d4a017", "#d4a017"])),
  style("jodhpur", "Jodhpur Mandala", "asia", DECO, ["#fff7e6", "#5c1a33", "#b23a5c"], d("mandala", ["#e9a03b", "#c84b6b", "#1f6f8b"]), "ct"),
  style("varanasi", "Varanasi", "asia", ELEGANT, ["#3b0d11", "#fbe9d0", "#e9a03b"], d("mandala", ["#e9a03b", "#d1495b", "#fbe9d0"])),

  // United States: film, theatre lights, stars and stripes, sunshine.
  style("burbank", "Burbank Film", "americas", DECO, ["#fbf6ea", "#1a1a1a", "#8a6508"], d("filmstrip", ["#1a1a1a", "#fbf6ea"]), "ct"),
  style("sunset-boulevard", "Sunset Boulevard", "americas", LUXE, ["#111111", "#f5e9c8", "#d4af37"], d("filmstrip", ["#d4af37", "#111111"]), "cn"),
  style("times-square", "Times Square", "americas", POSTER, ["#16161d", "#ffffff", "#ffcc33"], d("marquee", ["#ffcc33", "#ffe08a", "#ff5e5b"]), "ct+"),
  style("las-vegas", "Las Vegas", "americas", OUTLINE_BOLD, ["#2a0a3d", "#ffffff", "#ff3cac"], d("marquee", ["#ff3cac", "#ffe600", "#00e0ff"])),
  style("nashville", "Nashville", "americas", RETRO, ["#fbf6ea", "#1c2541", "#b22234"], d("americana", ["#b22234", "#fbf6ea", "#1c2541", "#ffffff"]), "ct"),
  style("route-66", "Route 66", "americas", CONDENSED, ["#f4efe6", "#1c2541", "#b22234"], d("americana", ["#b22234", "#f4efe6", "#1c2541", "#ffffff"]), "lt"),
  style("malibu", "Malibu Sun", "americas", ROUND, ["#fff8ee", "#1d3557", "#c4502f"], d("sunburst", ["#f4a261", "#e76f51"]), "cn"),
  // Brazil and Argentina: carnival, samba, the Amazon, football.
  style("rio-carnival", "Rio Carnaval", "americas", FARM, ["#fffdf5", "#2b1a4a", "#c2185b"], d("confetti", ["#009c3b", "#ffdf00", "#002776", "#d6336c", "#ff7f11"]), "ct"),
  style("salvador", "Salvador", "americas", ROUND, ["#1b1036", "#ffffff", "#ffdf00"], d("confetti", ["#ffdf00", "#00c2a8", "#ff5e5b", "#7b61ff"])),
  style("lapa", "Lapa Samba", "americas", POSTER, ["#ffdf00", "#002776", "#006b2b"], d("confetti", ["#009c3b", "#002776", "#ffffff"]), "cb"),
  style("manaus", "Manaus Amazon", "americas", FASHION, ["#f4f9f1", "#123524", "#1f7a4d"], d("jungle", ["#2d6a4f", "#40916c", "#1b4332"]), "cn"),
  style("belem", "Belém", "americas", APOTHECARY, ["#0f2a1d", "#f1f7ee", "#b7e4c7"], d("jungle", ["#2d6a4f", "#52b788", "#081c15"])),
  style("santos", "Santos Stripes", "americas", SWISS, ["#ffffff", "#111111", "#111111"], d("kit", ["#111111", "#ffffff"], "#111111"), "ct"),
  style("rosario", "Rosario Stripes", "americas", ROUND, ["#ffffff", "#0b2545", "#2f6aa8"], d("kit", ["#74acdf", "#ffffff"], "#74acdf"), "cn"),
  style("guadalajara", "Guadalajara Fiesta", "americas", FARM, ["#fffaf2", "#2b1a1a", "#c43a4e"], d("papel", ["#e4572e", "#f9c80e", "#2ec4b6", "#ff70a6", "#7b2cbf", "#3a2a1a"]), "ct"),
  style("san-miguel", "San Miguel", "americas", ROUND, ["#1b1b3a", "#ffffff", "#ffd23f"], d("papel", ["#ff70a6", "#ffd23f", "#3bceac", "#ee4266", "#ffffff"])),

  // Spain: football, flamenco, Al-Andalus, Roman Spain.
  style("barcelona-stripes", "Barcelona Stripes", "mediterranean", SWISS, ["#ffffff", "#0b1f4b", "#a50044"], d("kit", ["#a50044", "#004d98"], "#004d98"), "ct"),
  style("madrid-blanco", "Madrid Blanco", "mediterranean", LUXE, ["#ffffff", "#1a1a3a", "#8a6d1c"], d("kit", ["#ffffff", "#f1ece0", "#ffffff", "#c9a227", "#ffffff", "#f1ece0"], "#ffffff"), "cn"),
  style("madrid-pitch", "Madrid Pitch", "mediterranean", CONDENSED, ["#2e7d32", "#ffffff", "#ffffff"], d("pitch", ["#ffffff", "#1b5e20"]), "ct"),
  style("bilbao", "Bilbao Pitch", "mediterranean", BOLD, ["#1b5e20", "#ffffff", "#ffd54f"], d("pitch", ["#ffffff", "#2e7d32"])),
  style("sevilla-feria", "Sevilla Feria", "mediterranean", FASHION, ["#fffaf3", "#7a0f1d", "#b00e2a"], d("lunares", ["#c8102e", "#1a1a1a"]), "ct"),
  style("jerez", "Jerez Flamenco", "mediterranean", SCRIPT, ["#a50e25", "#fff6ee", "#ffe3b3"], d("lunares", ["#ffffff", "#ffe3b3"])),
  style("granada", "Granada Alhambra", "mediterranean", HERITAGE, ["#f6efe0", "#1f3b4d", "#8f6420"], d("khatam", ["#1f6f78", "#b8873b"])),
  style("segovia", "Segovia", "mediterranean", CLASSIC, ["#f4ede0", "#3a2a1c", "#7a5a2c"], d("columns", ["#b8a27a", "#8a6a3c"]), "cn"),

  // France: Breton stripes, Paris in love, the palace gardens.
  style("saint-malo", "Saint-Malo", "europe", EDITORIAL, ["#ffffff", "#13294b", "#c8102e"], d("breton", ["#13294b"]), "ct"),
  style("biarritz", "Biarritz", "europe", MODERN, ["#f3f8fb", "#0b3954", "#d62839"], d("breton", ["#0b3954"]), "lt"),
  style("montmartre", "Montmartre Amour", "europe", FASHION, ["#fff8f6", "#3a1f2b", "#b80f2a"], d("hearts", ["#c8102e", "#f4a6b0"]), "cn"),
  style("versailles", "Versailles", "europe", LUXE, ["#fbf7ee", "#1c2541", "#8a6508"], d("laurel", ["#b8860b", "#8a6a1c"]), "cn"),
  // Greece and Rome: Athena's key, temples, laurels.
  style("athena", "Athena", "europe", OUTLINE_SERIF, ["#f7f3ea", "#1d3557", "#1d3557"], d("meander", ["#1d3557"])),
  style("delphi", "Delphi", "europe", DECO, ["#14213d", "#f5efe0", "#d4a95a"], d("meander", ["#d4a95a"]), "cn"),
  style("acropolis", "Acropolis", "europe", CLASSIC, ["#f6f1e7", "#2b2118", "#7a5c24"], d("columns", ["#c9b99a", "#8a7a5c"])),
  style("olympia", "Olympia", "europe", ELEGANT, ["#fffdf6", "#2f3e23", "#8a6508"], d("laurel", ["#6a7f3c", "#b8860b"])),
  style("roma", "Roma Imperiale", "europe", LUXE, ["#5b1d1d", "#f9eee2", "#e7c08a"], d("laurel", ["#e7c08a", "#c9a06b"])),
  // Italy and Scotland: checked cloths.
  style("bologna", "Bologna Trattoria", "europe", FARM, ["#ffffff", "#3a1a1a", "#c8102e"], d("check", ["#c8102e"], "#ffffff"), "ct"),
  style("napoli", "Napoli", "europe", SCRIPT, ["#ffffff", "#13294b", "#1d6fa3"], d("check", ["#1d6fa3"], "#ffffff")),
  style("highlands", "Highlands Tartan", "europe", HERITAGE, ["#f8f4ea", "#1b2a24", "#b22234"], d("check", ["#1b4d3e", "#b22234"], "#f4efe2")),
  style("inverness", "Inverness", "europe", CONDENSED, ["#ffffff", "#13294b", "#c8102e"], d("check", ["#13294b", "#c8102e"], "#ffffff"), "ct"),
  // The Netherlands: tulips.
  style("keukenhof", "Keukenhof Tulips", "europe", ROUND, ["#fffdf6", "#2b2b2b", "#d62839"], d("tulips", ["#e63946", "#f4a261", "#2d6a4f"]), "ct"),
  style("lisse", "Lisse", "europe", EDITORIAL, ["#f4f1fa", "#2a1f3d", "#6a1fb0"], d("tulips", ["#9d4edd", "#ff70a6", "#2d6a4f"]), "lt"),

  // Islamic art: eight-pointed stars.
  style("samarkand", "Samarkand", "asia", HERITAGE, ["#0f3d5c", "#f4ecd8", "#e0b85a"], d("khatam", ["#2a9d8f", "#e0b85a"])),
  style("umayyad", "Umayyad Stars", "middleEast", ELEGANT, ["#f6efe3", "#3b1f12", "#7a4a1a"], d("khatam", ["#7a4a1a", "#1f6f5c"])),
  style("kairouan-stars", "Kairouan Stars", "tunisia", CLASSIC, ["#fbf6ea", "#0e2a3f", "#1d6fa3"], d("khatam", ["#1d6fa3", "#d1aa52"])),
  style("fes-el-bali", "Fès el Bali", "africa", APOTHECARY, ["#fdf7ec", "#0f4c5c", "#8f6420"], d("khatam", ["#0f4c5c", "#b8873b"]), "cn"),
  // Türkiye: the blue eye.
  style("kas", "Kaş Nazar", "middleEast", ROUND, ["#f3f8fc", "#0b2e59", "#1565c0"], d("nazar", ["#0d47a1", "#ffffff", "#64b5f6", "#111111"]), "cn"),
  style("beyoglu", "Beyoğlu", "middleEast", MAGAZINE, ["#0b2e59", "#ffffff", "#90caf9"], d("nazar", ["#1565c0", "#ffffff", "#90caf9", "#111111"])),
  // Africa: kente, the sun of Egypt.
  style("bonwire", "Bonwire Kente", "africa", POSTER, ["#fff8e7", "#2b1a0e", "#006b3f"], d("kente", ["#f2b705", "#006b3f", "#c8102e", "#1a1a1a"]), "ct"),
  style("adanwomase", "Adanwomase", "africa", ROUND, ["#1a1a1a", "#fff3d6", "#f2b705"], d("kente", ["#f2b705", "#006b3f", "#c8102e", "#fff3d6"])),
  style("aswan", "Aswan Sun", "africa", DECO, ["#f4e4c1", "#3b2416", "#8f5420"], d("sunburst", ["#d4a017", "#b8732e"]), "cn"),
  style("abu-simbel", "Abu Simbel", "africa", CLASSIC, ["#1b1b2f", "#f5e6c8", "#d4a645"], d("sunburst", ["#d4a645", "#d4a645"])),
  // Tunisia: jasmine, the Roman temples of Carthage, football.
  style("hammam-lif", "Hammam-Lif Jasmine", "tunisia", ELEGANT, ["#1d3b2a", "#f2f7f4", "#f2c14e"], d("sakura", ["#ffffff", "#f2c14e", "#9fbf8f"])),
  style("antonine", "Antonine Temple", "tunisia", CLASSIC, ["#f3ead6", "#2a2318", "#7a5c24"], d("columns", ["#c9b48a", "#8a6a2c"])),
  style("rades", "Radès Stripes", "tunisia", BOLD, ["#ffffff", "#1a1a1a", "#c8102e"], d("kit", ["#c8102e", "#ffffff"], "#c8102e"), "ct"),
  style("alice-springs", "Alice Springs", "oceania", POSTER, ["#fff3e6", "#3b1f0e", "#a8401f"], d("sunburst", ["#e76f51", "#f4a261"]), "ct"),
];

const TITLES = ["productName", "productNameFr", "productNameAr"];
const ACCENTS = ["claim"];
const textual = (e: LabelElement) => e.type === "text" || e.type === "field";
/** Arabic needs its own typeface, whatever the style. */
const arabicFont = (e: LabelElement) => e.font?.startsWith("noto-") ?? false;
/** A block in its own white box (importer, barcode) keeps its dark text so it stays readable. */
const boxed = (e: LabelElement) => Boolean(e.fill);

function roleOf(e: LabelElement): "heading" | "title" | "accent" | "body" {
  if (e.field === "brandName" || e.name === "Brand") return "heading";
  if (e.field && TITLES.includes(e.field)) return "title";
  if ((e.field && ACCENTS.includes(e.field)) || e.name === "Signature") return "accent";
  return "body";
}

/** Gives every block the colours of a palette: text in the ink of its side, accents and rules in the accent. */
export function applyPalette(layout: Layout, palette: LabelPalette, labelWidth: number): Layout {
  const third = labelWidth / 3;
  const onSide = (e: LabelElement) => Math.min(2, Math.max(0, Math.floor((e.x + e.w / 2) / third))) !== 1;
  const sideBackground = palette.side?.background ?? palette.background;
  // A design with a colour card keeps it: the card takes the text's background, the panel around it the accent.
  const cardOn = (side: boolean) => layout.elements.some((e) => e.id.startsWith(`${DECOR}card`) && onSide(e) === side);
  return {
    ...layout,
    backgrounds: {
      back: cardOn(true) ? palette.accent : sideBackground,
      front: cardOn(false) ? palette.accent : palette.background,
      right: cardOn(true) ? palette.accent : sideBackground,
    },
    elements: layout.elements.map((e) => {
      if (e.id.startsWith(`${DECOR}card`)) return { ...e, fill: onSide(e) ? sideBackground : palette.background };
      if (e.id.startsWith(`${DECOR}tone`)) return e.fill && !e.stroke ? { ...e, fill: palette.accent } : { ...e, stroke: palette.accent };
      const ink = onSide(e) && palette.side ? palette.side.ink : palette.ink;
      // The accent is chosen for the front; on two-tone sides the text colour reads better.
      const accent = onSide(e) && palette.side ? palette.side.ink : palette.accent;
      if (textual(e)) return boxed(e) ? e : { ...e, color: roleOf(e) === "accent" ? accent : ink };
      if (e.type === "shape" && e.shape === "line") return { ...e, stroke: accent };
      return e;
    }),
  };
}

/** Ids of the shapes a style adds start with this, so another style replaces them. */
export const DECOR = "decor-";
export const isDecor = (e: LabelElement) => e.id.startsWith(DECOR);

/** The shapes of a decor, in millimetres on a label of this size. They are locked so a click on the label picks the text. */
export function decorShapes(decor: Decor, palette: LabelPalette, { width, height }: LabelSize, photo?: string): LabelElement[] {
  const T = width / 3;
  const tones = decor.tones ?? [];
  const out: LabelElement[] = [];
  let n = 0;
  // The id tells the role and the kind of decor, so the text can later be fitted inside it.
  const shape = (role: "card" | "tone" | "art" | "back", name: string, e: Partial<LabelElement>) =>
    out.push({ id: `${DECOR}${role}-${decor.kind}-${n++}-${Math.random().toString(36).slice(2, 7)}`, type: "shape", shape: "rect", name, locked: true, x: 0, y: 0, w: 1, h: 1, ...e });
  const r = (v: number) => Math.round(v * 100) / 100;
  // Multi-colour decors keep every tone ("art" shapes): a new palette does not flatten them to one accent.
  const colours = tones.length ? tones : [palette.accent];
  const tone = (i: number) => colours[i % colours.length]!;
  if ((THEME_KINDS as readonly string[]).includes(decor.kind)) {
    themeShapes(decor.kind as ThemeKind, colours, { front: palette.background, side: palette.side?.background ?? palette.background }, { width, height }, shape);
    return out;
  }
  switch (decor.kind) {
    case "photo": {
      // The client's photo, cropped to fill its place; panels of colour over it hold the text.
      const place = decor.photo ?? "all";
      const box = {
        all: { x: 0, y: 0, w: width, h: height },
        frontLeft: { x: 0, y: 0, w: T * 2, h: height },
        front: { x: T, y: 0, w: T, h: height },
        window: { x: T, y: 0, w: T, h: r(height * .42) },
        strip: { x: T, y: 0, w: T * 2, h: r(Math.min(height * .26, 26)) },
      }[place];
      if (photo) {
        out.push({ id: `${DECOR}art-photo-${n++}-${Math.random().toString(36).slice(2, 7)}`, type: "image", name: "Photo", src: photo, cover: true, locked: true, x: r(box.x), y: box.y, w: r(box.w), h: box.h });
      }
      const veil = decor.veil ?? .88;
      const covered = place === "all" ? [0, 1, 2] : place === "frontLeft" ? [0, 1] : place === "front" ? [1] : [];
      for (const panel of covered) {
        shape("card", "Text panel", {
          x: r(panel * T + 2.4), y: 2.4, w: r(T - 4.8), h: r(height - 4.8), radius: 1.6, opacity: veil,
          fill: panel === 1 ? palette.background : palette.side?.background ?? palette.background,
        });
      }
      if (tones[0] && (place === "window" || place === "strip")) shape("art", "Photo edge", { x: r(box.x), y: r(box.y + box.h), w: r(box.w), h: .7, fill: tones[0] });
      break;
    }
    case "card":
    case "cards":
      for (const panel of decor.kind === "cards" ? [0, 1, 2] : [1]) {
        const fill = panel === 1 ? palette.background : palette.side?.background ?? palette.background;
        shape("card", "Colour card", { x: r(panel * T + 2.5), y: 2.5, w: r(T - 5), h: r(height - 5), radius: 4, fill });
        if (tones[0]) shape("tone", "Card line", { x: r(panel * T + 3.7), y: 3.7, w: r(T - 7.4), h: r(height - 7.4), radius: 3, stroke: tones[0], strokeWidth: .3 });
      }
      break;
    case "pill":
      shape("card", "Colour capsule", { x: r(T + 3.5), y: 3, w: r(T - 7), h: r(height - 6), radius: Math.min(100, r((T - 7) / 2)), fill: palette.background });
      if (tones[0]) shape("tone", "Capsule line", { x: r(T + 4.7), y: 4.2, w: r(T - 9.4), h: r(height - 8.4), radius: Math.min(100, r((T - 9.4) / 2)), stroke: tones[0], strokeWidth: .3 });
      break;
    case "arch":
      // Taller than the label: only its rounded top shows, the foot runs off the bottom edge.
      shape("card", "Colour arch", { x: r(T + 3.5), y: 3.5, w: r(T - 7), h: r(height + T), radius: Math.min(100, r((T - 7) / 2)), fill: palette.background });
      if (tones[0]) shape("tone", "Arch line", { x: r(T + 4.8), y: 4.8, w: r(T - 9.6), h: r(height + T), radius: Math.min(100, r((T - 9.6) / 2)), stroke: tones[0], strokeWidth: .35 });
      break;
    case "bands":
      for (const panel of [0, 1, 2]) {
        shape("tone", "Colour band", { x: r(panel * T), y: 0, w: r(T), h: 2.6, fill: tones[0] ?? palette.accent });
        if (panel === 1) {
          shape("tone", "Thin band", { x: r(T), y: 2.6, w: r(T), h: .7, fill: tones[1] ?? palette.accent });
          shape("tone", "Thin band", { x: r(T), y: r(height - 3.3), w: r(T), h: .7, fill: tones[1] ?? palette.accent });
          shape("tone", "Colour band", { x: r(T), y: r(height - 2.6), w: r(T), h: 2.6, fill: tones[0] ?? palette.accent });
        }
      }
      break;
    case "stripes":
      for (const [i, colour] of (tones.length ? tones : [palette.accent]).slice(0, 3).entries()) {
        shape("tone", "Stripe", { x: r(T + .6 + i), y: 0, w: .7, h: height, fill: colour });
        shape("tone", "Stripe", { x: r(2 * T - 1.3 - i), y: 0, w: .7, h: height, fill: colour });
      }
      break;
    case "frame":
      shape("tone", "Frame", { x: r(T + 2.6), y: 2.6, w: r(T - 5.2), h: r(height - 5.2), radius: 2.5, stroke: tones[0] ?? palette.accent, strokeWidth: .6 });
      shape("tone", "Inner frame", { x: r(T + 3.6), y: 3.6, w: r(T - 7.2), h: r(height - 7.2), radius: 1.8, stroke: tones[1] ?? palette.accent, strokeWidth: .25 });
      break;
    case "waves":
      // Layered hills across the whole label, the furthest first; only their tops show above the foot.
      for (const [i, top] of [.8, .855, .91].entries()) {
        shape("art", "Wave", { shape: "ellipse", x: r(-width * (.12 + i * .03)), y: r(height * top), w: r(width * (1.24 + i * .06)), h: r(height * .7), fill: tone(i) });
      }
      break;
    case "rainbow": {
      // Arches inside each other, one per colour, then the card that holds the text.
      const rings = Math.min(colours.length, 5);
      for (let i = 0; i <= rings; i++) {
        const inset = 3.2 + i * 1.25;
        const w = r(T - inset * 2);
        const e = { x: r(T + inset), y: r(inset), w, h: r(height + T), radius: Math.min(100, r(w / 2)) };
        if (i < rings) shape("art", "Rainbow arch", { ...e, fill: tone(i) });
        else shape("card", "Colour arch", { ...e, fill: palette.background });
      }
      break;
    }
    case "mosaic": {
      // A row of tiles along the top and the foot of every panel, the colours turning as they go.
      const s = r(Math.min(6, Math.max(3, T / 9)));
      const gap = .8;
      const count = Math.max(3, Math.floor((T - 3) / (s + gap)));
      const start = (T - (count * s + (count - 1) * gap)) / 2;
      for (const panel of [0, 1, 2]) {
        for (let i = 0; i < count; i++) {
          const x = r(panel * T + start + i * (s + gap));
          shape("art", "Tile", { x, y: 1.4, w: s, h: s, radius: r(s * .28), fill: tone(i + panel) });
          shape("art", "Tile", { x, y: r(height - 1.4 - s), w: s, h: s, radius: r(s * .28), fill: tone(i + panel + 2) });
        }
      }
      break;
    }
    case "rings": {
      // A sunrise at the foot of the front: circles of colour, largest first, only their tops showing.
      const d = r(Math.min(T * .86, height * .7));
      for (let i = 0; i < Math.min(colours.length, 5); i++) {
        const size = r(d - i * (d / 5.5));
        if (size < 5) break;
        shape("art", "Colour ring", { shape: "ellipse", x: r(T + (T - size) / 2), y: r(height - size / 2), w: size, h: size, fill: tone(i) });
      }
      break;
    }
    case "corners": {
      // An L of two bars in each corner of every panel, each corner its own colour.
      const len = r(Math.min(T, height) * .16);
      const at = 1.8;
      const bar = .9;
      for (const panel of [0, 1, 2]) {
        const x0 = panel * T + at;
        const x1 = (panel + 1) * T - at;
        [[x0, at, 1, 1], [x1, at, -1, 1], [x0, height - at, 1, -1], [x1, height - at, -1, -1]].forEach(([x, y, dx, dy], i) => {
          const fill = tone(i + panel);
          shape("art", "Corner", { x: r(dx! > 0 ? x! : x! - len), y: r(dy! > 0 ? y! : y! - bar), w: len, h: bar, fill });
          shape("art", "Corner", { x: r(dx! > 0 ? x! : x! - bar), y: r(dy! > 0 ? y! : y! - len), w: bar, h: len, fill });
        });
      }
      break;
    }
    case "dots": {
      const d = 1.8;
      const step = 3.4;
      const count = Math.max(3, Math.floor((T - 4) / step));
      const start = (T - ((count - 1) * step + d)) / 2;
      for (const panel of [0, 1, 2]) {
        for (let i = 0; i < count; i++) {
          const x = r(panel * T + start + i * step);
          shape("art", "Dot", { shape: "ellipse", x, y: 1.6, w: d, h: d, fill: tone(i) });
          shape("art", "Dot", { shape: "ellipse", x, y: r(height - 1.6 - d), w: d, h: d, fill: tone(i + 1) });
        }
      }
      break;
    }
    case "tricolour":
      // Three thin bands across the whole label at the top, the same in reverse at the foot.
      for (let i = 0; i < 3; i++) {
        shape("art", "Colour band", { x: 0, y: r(i * 1.15), w: width, h: 1.15, fill: tone(i) });
        shape("art", "Colour band", { x: 0, y: r(height - (i + 1) * 1.15), w: width, h: 1.15, fill: tone(i) });
      }
      break;
    case "blocks":
      // A card on every panel; applyStyle gives each panel around it its own colour.
      for (const panel of [0, 1, 2]) {
        const fill = panel === 1 ? palette.background : palette.side?.background ?? palette.background;
        shape("card", "Colour card", { x: r(panel * T + 2.5), y: 2.5, w: r(T - 5), h: r(height - 5), radius: 4, fill });
      }
      break;
    case "medallion": {
      const d = r(T * .78);
      shape("tone", "Medallion", { shape: "ellipse", x: r(T + (T - d) / 2), y: 4, w: d, h: d, fill: tones[0] ?? palette.accent });
      shape("tone", "Medallion ring", { shape: "ellipse", x: r(T + (T - d) / 2 + 1.4), y: 5.4, w: r(d - 2.8), h: r(d - 2.8), stroke: tones[1] ?? palette.accent, strokeWidth: .35 });
      break;
    }
    case "sidebar": {
      // A bar down the left edge of the front, and a fine line beside it.
      const bar = r(Math.max(2.2, T * .07));
      shape("art", "Side bar", { x: r(T), y: 0, w: bar, h: height, fill: tone(0) });
      if (tones[1]) shape("art", "Side line", { x: r(T + bar + .8), y: 0, w: .45, h: height, fill: tones[1] });
      break;
    }
    case "header":
    case "footer": {
      // A broad band on the front, a narrow one on the sides; a fine line on the text side of the front band.
      const band = r(Math.min(9, Math.max(4, height * .11)));
      const top = decor.kind === "header";
      for (const panel of [0, 1, 2]) {
        const h = panel === 1 ? band : 1.2;
        shape("art", top ? "Header band" : "Footer band", { x: r(panel * T), y: top ? 0 : r(height - h), w: r(T), h, fill: tone(0) });
      }
      if (tones[1]) shape("art", "Band line", { x: r(T), y: top ? r(band + .6) : r(height - band - 1), w: r(T), h: .4, fill: tones[1] });
      break;
    }
    case "pinstripes":
      // A heavier and a finer line at the top and the foot of every panel, like a wine label.
      for (const panel of [0, 1, 2]) {
        shape("art", "Pinstripe", { x: r(panel * T), y: 1.4, w: r(T), h: .5, fill: tone(0) });
        shape("art", "Pinstripe", { x: r(panel * T), y: 2.3, w: r(T), h: .2, fill: tone(1) });
        shape("art", "Pinstripe", { x: r(panel * T), y: r(height - 2.5), w: r(T), h: .2, fill: tone(1) });
        shape("art", "Pinstripe", { x: r(panel * T), y: r(height - 1.9), w: r(T), h: .5, fill: tone(0) });
      }
      break;
    case "frames":
      for (const panel of [0, 1, 2]) {
        shape("art", "Frame", { x: r(panel * T + 2.4), y: 2.4, w: r(T - 4.8), h: r(height - 4.8), radius: 1.5, stroke: tone(0), strokeWidth: .45 });
        shape("art", "Inner frame", { x: r(panel * T + 3.3), y: 3.3, w: r(T - 6.6), h: r(height - 6.6), radius: 1, stroke: tones[1] ?? tone(0), strokeWidth: .2 });
      }
      break;
    case "oval":
      // The oval cartouche holds the front's text; the panel around it takes the outer colour.
      shape("card", "Colour oval", { shape: "ellipse", x: r(T + 2.5), y: 2.5, w: r(T - 5), h: r(height - 5), fill: palette.background });
      if (tones[0]) shape("tone", "Oval line", { shape: "ellipse", x: r(T + 3.6), y: 3.6, w: r(T - 7.2), h: r(height - 7.2), stroke: tones[0], strokeWidth: .3 });
      break;
    case "diamond": {
      // A square turned on its point, outlined, behind the middle of the front.
      const side = r((Math.min(T, height) - 6) / Math.SQRT2);
      const at = (s: number) => ({ x: r(T * 1.5 - s / 2), y: r(height / 2 - s / 2), w: s, h: s, rotation: 45 });
      shape("art", "Diamond", { ...at(side), stroke: tone(0), strokeWidth: .4 });
      if (side > 8) shape("art", "Inner diamond", { ...at(r(side - 2.4)), stroke: tones[1] ?? tone(0), strokeWidth: .2 });
      break;
    }
    case "olives": {
      // An olive branch across the top of the front: a stem, leaves turned to either side, two olives.
      const k = Math.min(1.3, Math.max(.8, T / 40));
      const length = r(Math.min(T * .5, 20));
      const cx = T * 1.5;
      const cy = 3.4 + 2 * k;
      const leaf = { w: r(3.4 * k), h: r(1.3 * k) };
      shape("art", "Stem", { x: r(cx - length / 2), y: r(cy - .15), w: length, h: .3, radius: .15, fill: tones[2] ?? tone(0) });
      [-.4, -.24, -.08, .08, .24, .4].forEach((t, i) => {
        const up = i % 2 === 0;
        const dy = (up ? -.9 : .9) * k;
        shape("art", "Leaf", {
          shape: "ellipse", x: r(cx + t * length - leaf.w / 2), y: r(cy + dy - leaf.h / 2), ...leaf,
          rotation: (up ? 1 : -1) * (t < 0 ? 25 : -25), fill: tone(0),
        });
      });
      for (const side of [-1, 1]) {
        shape("art", "Olive", { shape: "ellipse", x: r(cx + side * 1.3 * k - .75 * k), y: r(cy + .3 * k), w: r(1.5 * k), h: r(1.9 * k), fill: tones[1] ?? tone(0) });
      }
      break;
    }
  }
  return out;
}

/** The photo a photo style shows: the one already on the label, otherwise the logo. */
export function photoOf(layout: Layout) {
  const images = layout.elements.filter((e) => e.type === "image" && e.src && !e.hidden);
  return (images.find((e) => e.cover) ?? images[0])?.src;
}

/**
 * Restyles the label: typefaces by role, then the style's colours. The shapes of the previous style go,
 * and this style's shapes go under everything else.
 */
export function applyStyle(layout: Layout, style: LabelStyle, size: LabelSize, photo = photoOf(layout)): Layout {
  const labelWidth = size.width;
  const typed: Layout = {
    ...layout,
    elements: [...(style.decor ? decorShapes(style.decor, style.palette, size, photo) : []), ...layout.elements.filter((e) => !isDecor(e))].map((e) => {
      if (!textual(e)) return e;
      const type = style[roleOf(e)];
      return {
        ...e,
        font: arabicFont(e) ? e.font : type.font,
        weight: type.weight ?? e.weight,
        italic: type.italic ?? false,
        uppercase: e.field === "nutrition" || e.table ? e.uppercase : type.uppercase ?? false,
        tracking: type.tracking ?? 0,
        outline: type.outline ? true : undefined,
      };
    }),
  };
  const coloured = applyPalette(typed, style.palette, labelWidth);
  // Shapes keep the style's own colours; the panels around a card or an arch take its outer colour.
  const decor = style.decor;
  if (!decor) return arrangeFront(coloured, style.arrange, size);
  const shaped = new Map(typed.elements.filter(isDecor).map((e) => [e.id, e]));
  const outer = decor.outer;
  const around = outer && ["card", "pill", "arch", "cards", "oval", ...CARD_THEMES].includes(decor.kind);
  const everySide = ["cards", ...CARD_THEMES].includes(decor.kind);
  const tones = decor.tones ?? [];
  return arrangeFront({
    ...coloured,
    backgrounds: decor.kind === "blocks" && tones.length
      ? { back: tones[0]!, front: tones[1] ?? tones[0]!, right: tones[2] ?? tones[0]! }
      : around
      ? { ...coloured.backgrounds, front: outer, ...(everySide ? { back: outer, right: outer } : {}) }
      : coloured.backgrounds,
    elements: coloured.elements.map((e) => shaped.get(e.id) ?? e),
  }, style.arrange, size);
}

/**
 * Lays out the front as a style asks: the text aligned left, centred or right, the logo (or the brand)
 * above the product name, under it or at the foot of the text, and the logo at its own width. The net
 * quantity and the signature stay at the foot. A style without an arrangement centres the front again
 * and brings the logo back on top, so going back from an arranged style restores the template's look.
 */
function arrangeFront(layout: Layout, arrange: Arrange | undefined, { width }: LabelSize): Layout {
  const T = width / 3;
  const margin = Math.max(SAFE_MARGIN + .4, T * .07);
  const align = arrange?.align ?? "center";
  const order = arrange?.order ?? "logoTop";
  const r = (v: number) => Math.round(v * 100) / 100;
  const front = layout.elements.filter((e) => !isDecor(e) && !e.hidden && !e.locked && Math.floor((e.x + e.w / 2) / T) === 1);
  if (!front.length) return layout;
  const images = front.filter((e) => e.type === "image");
  const logo = images.length ? images.reduce((a, b) => (a.w * a.h >= b.w * b.h ? a : b)) : undefined;
  const changed = new Map<string, LabelElement>();
  const get = (e: LabelElement) => changed.get(e.id) ?? e;

  let scaled = false;
  if (logo && arrange?.logo) {
    const w = r(Math.min(T - margin * 2, T * arrange.logo));
    if (Math.abs(w - logo.w) > .05) {
      changed.set(logo.id, { ...logo, w, h: r(logo.h * (w / logo.w)) });
      scaled = true;
    }
  }
  for (const e of front) {
    const cur = get(e);
    if (textual(cur)) changed.set(e.id, { ...cur, align });
    else if (cur.type === "image" || (cur.type === "shape" && cur.shape === "line")) {
      const x = align === "left" ? T + margin : align === "right" ? 2 * T - margin - cur.w : T + (T - cur.w) / 2;
      changed.set(e.id, { ...cur, x: r(x) });
    }
  }

  // The head of the front, top down, without the foot.
  const isLogo = (e: LabelElement) => e.id === logo?.id || roleOf(e) === "heading";
  const isRule = (e: LabelElement) => e.type === "shape" && e.shape === "line";
  const head = front
    .filter((e) => e.field !== "netQuantity" && e.name !== "Signature")
    .map(get)
    .sort((a, b) => a.y - b.y);
  const RANKS = {
    logoTop: { logo: 0, rule: 1, title: 2, origin: 3, claim: 4 },
    nameTop: { title: 0, rule: 1, logo: 2, origin: 3, claim: 4 },
    logoBottom: { title: 0, origin: 1, claim: 2, rule: 3, logo: 4 },
  }[order];
  const known = (e: LabelElement): number | undefined =>
    isLogo(e) ? RANKS.logo : isRule(e) ? RANKS.rule : e.field === "origin" ? RANKS.origin
    : roleOf(e) === "title" ? RANKS.title : roleOf(e) === "accent" ? RANKS.claim : undefined;
  // A block without a place of its own follows the block above it.
  let last = -1;
  const ranked = head.map((e, i) => {
    const rank = known(e) ?? last + .5;
    last = rank;
    return { e, rank, i };
  });
  const sorted = [...ranked].sort((a, b) => a.rank - b.rank || a.i - b.i).map(({ e }) => e);
  const moved = sorted.some((e, i) => e.id !== head[i]!.id);
  // Without an arrangement, only a logo that another style moved goes back on top.
  const restack = arrange ? moved || scaled : moved && !isLogo(head[0]!) && head.some(isLogo);
  if (restack && head.length) {
    let y = head[0]!.y;
    sorted.forEach((e, i) => {
      changed.set(e.id, { ...e, y: r(y) });
      const next = sorted[i + 1];
      const gap = isLogo(e) && e.type === "image" ? 2.4 : isRule(e) || (next && isRule(next)) ? 2.2 : 1.6;
      y += e.h + gap;
    });
  }
  return changed.size ? { ...layout, elements: layout.elements.map((e) => changed.get(e.id) ?? e) } : layout;
}

// --- Colours from a logo ----------------------------------------------------------------------------

type RGB = [number, number, number];
const hex = (c: number[]) => "#" + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
const luminance = (c: number[]) => (0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!) / 255;
const saturation = (c: number[]) => {
  const max = Math.max(...c);
  return max === 0 ? 0 : (max - Math.min(...c)) / max;
};
const mix = (a: number[], b: number[], t: number): RGB => a.map((v, i) => v + (b[i]! - v) * t) as RGB;
const distance = (a: number[], b: number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const WHITE: RGB = [255, 255, 255];
const BLACK: RGB = [0, 0, 0];
const GOLD: RGB = [214, 178, 96];
/** Darkens a colour until light text reads well on it. */
const deep = (c: RGB): RGB => {
  let out = c;
  while (luminance(out) > .3) out = mix(out, BLACK, .15);
  return out;
};
/** Readable text on a background: a cream or a near-black taken from the brand colour. */
const textOn = (background: RGB, tint: RGB): RGB => (luminance(background) < .5 ? mix(tint, WHITE, .93) : mix(tint, BLACK, .82));

/** The main colours of a logo, most used first, or null when the picture cannot be read. */
export async function logoColours(src: string): Promise<{ main: RGB; second?: RGB } | null> {
  const image = await new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
  if (!image || !image.naturalWidth) return null;
  const side = 64;
  const canvas = document.createElement("canvas");
  canvas.width = side;
  canvas.height = side;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(image, 0, 0, side, side);
  let data: Uint8ClampedArray;
  try {
    data = ctx.getImageData(0, 0, side, side).data;
  } catch {
    return null; // A picture from a site that does not allow reading it.
  }
  // Colours in buckets of 16 levels per channel, weighted by how often they appear.
  const buckets = new Map<string, { sum: number[]; count: number }>();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3]! < 128) continue;
    const rgb = [data[i]!, data[i + 1]!, data[i + 2]!];
    const key = rgb.map((v) => v >> 4).join(",");
    const bucket = buckets.get(key) ?? { sum: [0, 0, 0], count: 0 };
    bucket.sum = bucket.sum.map((v, n) => v + rgb[n]!);
    bucket.count++;
    buckets.set(key, bucket);
  }
  const colours = [...buckets.values()].map((b) => ({ rgb: b.sum.map((v) => v / b.count) as RGB, count: b.count })).sort((a, b) => b.count - a.count);
  if (!colours.length) return null;
  // The near-white and near-black of most logos are paper and outline, not the brand colour.
  const branded = colours.filter((c) => saturation(c.rgb) > .2 && luminance(c.rgb) > .06 && luminance(c.rgb) < .94);
  const main = (branded[0] ?? colours.find((c) => luminance(c.rgb) < .9) ?? colours[0]!).rgb;
  const second = branded.find((c) => distance(c.rgb, main) > 90)?.rgb;
  return { main, second };
}

export type LogoPaletteKey = "deep" | "pale" | "twoTone" | "reversed" | "white" | "accent";

/** Six palettes made from a logo's colours, from a deep brand background to a white label with brand text. */
export function palettesFromLogo({ main, second }: { main: RGB; second?: RGB }): { key: LogoPaletteKey; palette: LabelPalette }[] {
  const dark = deep(main);
  const pale = mix(main, WHITE, .88);
  const other = second ?? GOLD;
  const accentOnDark = luminance(other) > .35 ? other : mix(other, WHITE, .5);
  const accentOnLight = luminance(main) > .6 ? mix(main, BLACK, .45) : main;
  const list: { key: LogoPaletteKey; palette: LabelPalette }[] = [
    { key: "deep", palette: { background: hex(dark), ink: hex(textOn(dark, main)), accent: hex(accentOnDark) } },
    { key: "pale", palette: { background: hex(pale), ink: hex(textOn(pale, main)), accent: hex(accentOnLight) } },
    { key: "twoTone", palette: { background: hex(dark), ink: hex(textOn(dark, main)), accent: hex(accentOnDark), side: { background: hex(pale), ink: hex(textOn(pale, main)) } } },
    { key: "reversed", palette: { background: hex(pale), ink: hex(textOn(pale, main)), accent: hex(accentOnLight), side: { background: hex(dark), ink: hex(textOn(dark, main)) } } },
    { key: "white", palette: { background: "#ffffff", ink: hex(deep(main)), accent: hex(accentOnLight) } },
  ];
  if (second) {
    const background = deep(second);
    list.push({ key: "accent", palette: { background: hex(background), ink: hex(textOn(background, second)), accent: hex(luminance(main) > .35 ? main : mix(main, WHITE, .5)) } });
  }
  return list;
}

// --- Colour sets: several colours for one design ------------------------------------------------------

/** A palette for the text and the panels, and the colours its shapes take in turn. */
export type ColourSet = { key: string; palette: LabelPalette; tones: string[] };

const fromHsl = (h: number, s: number, l: number): RGB => {
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [f(0) * 255, f(8) * 255, f(4) * 255];
};
/** A small seeded random generator, so the same seed gives the same sets on the server and in the browser. */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Hue steps of colour schemes that sit well together.
const SCHEMES: number[][] = [
  [0, 30, 60, 200],      // warm with a cool note
  [0, 120, 240, 60],     // triadic
  [0, 180, 30, 210],     // complementary pairs
  [0, 150, 210, 40],     // split complementary
  [0, 20, 40, 180],      // analogous and its opposite
  [0, 90, 180, 270],     // square
];
const LOOKS = [
  { s: [.62, .7, .75, .55], l: [.42, .55, .62, .3], dark: false },  // bright
  { s: [.4, .45, .5, .35], l: [.72, .78, .68, .35], dark: false },  // pastel
  { s: [.45, .5, .55, .35], l: [.35, .45, .55, .25], dark: false }, // earthy
  { s: [.75, .8, .7, .6], l: [.55, .6, .5, .7], dark: true },       // vivid on dark
];

/** Several multi-colour sets, different for each seed: press "Generate" again for new ones. */
export function randomColourSets(seed: number, count = 8): ColourSet[] {
  const random = seeded(seed * 7919 + 13);
  return Array.from({ length: count }, (_, n) => {
    const base = random() * 360;
    const scheme = SCHEMES[Math.floor(random() * SCHEMES.length)]!;
    const look = LOOKS[(n + Math.floor(random() * LOOKS.length)) % LOOKS.length]!;
    const tones = scheme.map((step, i) => fromHsl((base + step) % 360, look.s[i]!, look.l[i]!));
    const background: RGB = look.dark ? fromHsl(base, .25, .1) : fromHsl(base, .35, .97);
    const ink = textOn(background, tones[3]!);
    const accent = luminance(background) < .5 ? tones[1]! : deep(tones[0]!);
    return { key: `set-${seed}-${n}`, tones: tones.map(hex), palette: { background: hex(background), ink: hex(ink), accent: hex(accent) } };
  });
}

/** Colour sets built on the logo's colours, with lighter, deeper and opposite shades added. */
export function colourSetsFromLogo({ main, second }: { main: RGB; second?: RGB }): ColourSet[] {
  const other = second ?? GOLD;
  // A shade clearly darker than the colour, even when the logo is already dark.
  const darker = (c: RGB) => (luminance(c) < .3 ? mix(c, BLACK, .45) : deep(c));
  const lighter = (c: RGB) => (luminance(c) < .3 ? mix(c, WHITE, .3) : c);
  const shades: RGB[][] = [
    [main, other, mix(main, WHITE, .55), darker(main)],
    [darker(main), lighter(main), mix(other, WHITE, .3), other],
    [other, mix(main, WHITE, .35), main, darker(other)],
    [main, mix(main, other, .5), other, mix(main, WHITE, .75)],
  ];
  return shades.map((tones, n) => {
    const background: RGB = n === 1 ? deep(main) : mix(main, WHITE, .94);
    return {
      key: `logo-set-${n}`,
      tones: tones.map(hex),
      palette: { background: hex(background), ink: hex(textOn(background, main)), accent: hex(luminance(background) < .5 ? other : deep(main)) },
    };
  });
}

/**
 * Puts a colour set on the label: the text and plain panels take its palette, every shape of the design
 * takes the next colour of the set, and the panels around a card take a colour of their own.
 */
export function applyColourSet(layout: Layout, set: ColourSet, labelWidth: number): Layout {
  const T = labelWidth / 3;
  const panelOf = (e: LabelElement) => Math.min(2, Math.max(0, Math.floor((e.x + e.w / 2) / T)));
  const coloured = applyPalette(layout, set.palette, labelWidth);
  const tones = set.tones.length ? set.tones : [set.palette.accent];
  let next = 0;
  const elements = coloured.elements.map((e) => {
    if (!isDecor(e) && !(e.type === "shape" && e.shape !== "line" && !e.locked)) return e;
    if (e.id.startsWith(`${DECOR}card`)) return e;
    const colour = tones[next++ % tones.length]!;
    return e.fill && !e.stroke ? { ...e, fill: colour } : e.stroke ? { ...e, stroke: colour } : { ...e, fill: colour };
  });
  const cards = new Set(coloured.elements.filter((e) => e.id.startsWith(`${DECOR}card`)).map(panelOf));
  const keys = ["back", "front", "right"] as const;
  const backgrounds = { ...coloured.backgrounds } as NonNullable<Layout["backgrounds"]>;
  keys.forEach((key, panel) => {
    if (cards.has(panel)) backgrounds[key] = tones[(panel + 1) % tones.length]!;
  });
  return { ...coloured, backgrounds, elements };
}
