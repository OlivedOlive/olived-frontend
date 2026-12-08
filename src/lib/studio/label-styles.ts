import type { LabelElement, LabelSize, Layout } from "./layout";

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
type Type = { font: string; weight?: LabelElement["weight"]; italic?: boolean; uppercase?: boolean; tracking?: number };
export type StyleGroup = "light" | "dark" | "twoTone" | "shapes" | "multi";
/**
 * Shapes a style draws under the text, as ordinary blocks the client can recolour, round, move or delete:
 * a rounded colour card or an arch holding the text (with `outer` around it), cards on every side,
 * colour bands at the top and foot, stripes along the edges, a double frame, or a medallion behind the
 * brand. `tones` are the extra colours of bands, stripes, frames and rings.
 * Multi-colour decors use every tone: layered waves along the foot, a rainbow of arches, a mosaic of
 * tiles, rings of colour, corner brackets, rows of dots, three-colour bands, or a different colour
 * around each panel's card ("blocks").
 */
export type DecorKind = "card" | "pill" | "arch" | "cards" | "bands" | "stripes" | "frame" | "medallion"
  | "waves" | "rainbow" | "mosaic" | "rings" | "corners" | "dots" | "tricolour" | "blocks";
export type Decor = { kind: DecorKind; outer?: string; tones?: string[] };
/** Where a style takes its colours from: the gallery can show one part of the world at a time. */
export const STYLE_REGIONS = ["tunisia", "mediterranean", "europe", "middleEast", "africa", "asia", "americas"] as const;
export type StyleRegion = typeof STYLE_REGIONS[number];
export type LabelStyle = {
  key: string;
  /** A place, the same in every language. */
  name: string;
  group: StyleGroup;
  region: StyleRegion;
  decor?: Decor;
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
export function decorShapes(decor: Decor, palette: LabelPalette, { width, height }: LabelSize): LabelElement[] {
  const T = width / 3;
  const tones = decor.tones ?? [];
  const out: LabelElement[] = [];
  let n = 0;
  // The id tells the role and the kind of decor, so the text can later be fitted inside it.
  const shape = (role: "card" | "tone" | "art", name: string, e: Partial<LabelElement>) =>
    out.push({ id: `${DECOR}${role}-${decor.kind}-${n++}-${Math.random().toString(36).slice(2, 7)}`, type: "shape", shape: "rect", name, locked: true, x: 0, y: 0, w: 1, h: 1, ...e });
  const r = (v: number) => Math.round(v * 100) / 100;
  // Multi-colour decors keep every tone ("art" shapes): a new palette does not flatten them to one accent.
  const colours = tones.length ? tones : [palette.accent];
  const tone = (i: number) => colours[i % colours.length]!;
  switch (decor.kind) {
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
  }
  return out;
}

/**
 * Restyles the label: typefaces by role, then the style's colours. The shapes of the previous style go,
 * and this style's shapes go under everything else.
 */
export function applyStyle(layout: Layout, style: LabelStyle, size: LabelSize): Layout {
  const labelWidth = size.width;
  const typed: Layout = {
    ...layout,
    elements: [...(style.decor ? decorShapes(style.decor, style.palette, size) : []), ...layout.elements.filter((e) => !isDecor(e))].map((e) => {
      if (!textual(e)) return e;
      const type = style[roleOf(e)];
      return {
        ...e,
        font: arabicFont(e) ? e.font : type.font,
        weight: type.weight ?? e.weight,
        italic: type.italic ?? false,
        uppercase: e.field === "nutrition" || e.table ? e.uppercase : type.uppercase ?? false,
        tracking: type.tracking ?? 0,
      };
    }),
  };
  const coloured = applyPalette(typed, style.palette, labelWidth);
  // Shapes keep the style's own colours; the panels around a card or an arch take its outer colour.
  const decor = style.decor;
  if (!decor) return coloured;
  const shaped = new Map(typed.elements.filter(isDecor).map((e) => [e.id, e]));
  const outer = decor.outer;
  const around = outer && ["card", "pill", "arch", "cards"].includes(decor.kind);
  const tones = decor.tones ?? [];
  return {
    ...coloured,
    backgrounds: decor.kind === "blocks" && tones.length
      ? { back: tones[0]!, front: tones[1] ?? tones[0]!, right: tones[2] ?? tones[0]! }
      : around
      ? { ...coloured.backgrounds, front: outer, ...(decor.kind === "cards" ? { back: outer, right: outer } : {}) }
      : coloured.backgrounds,
    elements: coloured.elements.map((e) => shaped.get(e.id) ?? e),
  };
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
