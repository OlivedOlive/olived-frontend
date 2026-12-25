import type { Locale } from "@/i18n/config";

/**
 * The ORZETA photos distributors download (/packaged-products/sales-kit). `npm run sales-kit` makes the files in
 * public/downloads/sales-kit from `source` (in src/assets/images): PNG when the background is transparent, else JPEG.
 * `name` says what the photo shows: a signature, a pack of content/orzeta-packs.ts, or a scene.
 */
export const kitPhotos = [
  { file: "orzeta-sun.png", source: "orzeta-sun.webp", signature: "sun" },
  { file: "orzeta-grove.png", source: "orzeta-grove.webp", signature: "grove" },
  { file: "orzeta-organic.png", source: "orzeta-organic.webp", signature: "organic" },
  { file: "orzeta-tin-250ml.png", source: "site/orzeta-pack-tin-250ml.webp", pack: "tin-250ml" },
  { file: "orzeta-tin-500ml.png", source: "site/orzeta-pack-tin-500ml.webp", pack: "tin-500ml" },
  { file: "orzeta-tin-750ml.png", source: "site/orzeta-pack-tin-750ml.webp", pack: "tin-750ml" },
  { file: "orzeta-tin-1l.png", source: "site/orzeta-pack-tin-1l.webp", pack: "tin-1l" },
  { file: "orzeta-tin-2l.png", source: "site/orzeta-pack-tin-2l.webp", pack: "tin-2l" },
  { file: "orzeta-tin-5l.png", source: "site/orzeta-pack-tin-5l.webp", pack: "tin-5l" },
  { file: "orzeta-pet-1l.png", source: "site/orzeta-pack-pet-1l.webp", pack: "pet-1l" },
  { file: "orzeta-pet-5l.png", source: "site/orzeta-pack-pet-5l.webp", pack: "pet-5l" },
  { file: "orzeta-range.jpg", source: "site/orzeta-trio.webp", scene: "range" },
  { file: "orzeta-shelf.jpg", source: "site/orzeta-shelf.webp", scene: "shelf" },
  { file: "orzeta-tin-250ml-range.jpg", source: "site/orzeta-tin-250ml.webp", pack: "tin-250ml", three: true },
  { file: "orzeta-tin-750ml-range.jpg", source: "site/orzeta-tin-750ml.webp", pack: "tin-750ml", three: true },
  { file: "orzeta-tin-1l-range.jpg", source: "site/orzeta-tin-1l.webp", pack: "tin-1l", three: true },
  { file: "orzeta-tin-2l-range.jpg", source: "site/orzeta-tin-2l.webp", pack: "tin-2l", three: true },
  { file: "orzeta-pet-5l-range.jpg", source: "site/orzeta-pet-5l.webp", pack: "pet-5l", three: true },
] as const;

export const KIT_FOLDER = "/downloads/sales-kit";
export const kitZip = `${KIT_FOLDER}/orzeta-photos.zip`;
export const sheetHref = (locale: Locale) => `${KIT_FOLDER}/orzeta-product-sheet-${locale}.pdf`;

/** File sizes. Written by `npm run sales-kit`: do not change by hand. */
export const kitZipSize = "4.9 MB";
export const sheetSizes: Record<Locale, string> = {
  en: "1019 KB", fr: "1021 KB", de: "1021 KB", es: "1020 KB", it: "1020 KB", pt: "1020 KB", nl: "1020 KB", tr: "1.0 MB", ar: "1.0 MB", ja: "1.1 MB", ru: "1.2 MB", "zh-Hant": "1.1 MB", "zh-Hans": "1.1 MB", ko: "1.0 MB",
};
