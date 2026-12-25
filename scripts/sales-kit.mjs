/**
 * Makes the ORZETA sales kit in public/downloads/sales-kit: the photos (PNG or JPEG), one ZIP with all of them, and the
 * one-page product sheet in the 14 languages. Writes the file sizes to src/content/sales-kit.ts.
 * Run it again when a photo, a product text or a size changes.
 * Run with the site running: `npm run dev` in one terminal, then `npm run sales-kit`.
 * Some languages only: npm run sales-kit -- fr de      Another address: SITE_URL=http://localhost:4000 npm run sales-kit
 */
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { crc32 } from "node:zlib";
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { kitPhotos } from "../src/content/sales-kit.ts";

const base = process.env.SITE_URL ?? "http://localhost:3000";
const locales = ["en", "fr", "de", "es", "it", "pt", "nl", "tr", "ar", "ja", "ru", "zh-Hant", "zh-Hans", "ko"];
const out = new URL("../public/downloads/sales-kit/", import.meta.url);
const list = new URL("../src/content/sales-kit.ts", import.meta.url);
const size = (bytes) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`);
await mkdir(out, { recursive: true });

/** A ZIP of files already compressed (photos): stored as they are, dated 1 January 2026 so the same photos give the same file. */
function zip(files) {
  const parts = [];
  const index = [];
  let at = 0;
  for (const { name, data } of files) {
    const path = Buffer.from(name);
    const head = Buffer.alloc(26);
    head.writeUInt16LE(20, 0); // version, flags and method 0 (stored)
    head.writeUInt16LE(((2026 - 1980) << 9) | (1 << 5) | 1, 8);
    head.writeUInt32LE(crc32(data), 10);
    head.writeUInt32LE(data.length, 14);
    head.writeUInt32LE(data.length, 18);
    head.writeUInt16LE(path.length, 22);
    parts.push(Buffer.from("PK\x03\x04", "latin1"), head, path, data);
    const place = Buffer.alloc(14);
    place.writeUInt32LE(at, 10);
    index.push(Buffer.from("PK\x01\x02", "latin1"), Buffer.from([20, 0]), head, place, path);
    at += 30 + path.length + data.length;
  }
  const directory = Buffer.concat(index);
  const end = Buffer.alloc(18);
  end.writeUInt16LE(files.length, 4);
  end.writeUInt16LE(files.length, 6);
  end.writeUInt32LE(directory.length, 8);
  end.writeUInt32LE(at, 12);
  return Buffer.concat([...parts, directory, Buffer.from("PK\x05\x06", "latin1"), end]);
}

const files = await Promise.all(kitPhotos.map(async ({ file, source }) => {
  const image = sharp(fileURLToPath(new URL(`../src/assets/images/${source}`, import.meta.url)));
  const data = await (file.endsWith(".png") ? image.png({ compressionLevel: 9 }) : image.jpeg({ quality: 92, mozjpeg: true })).toBuffer();
  await writeFile(new URL(file, out), data);
  return { name: file, data };
}));
const archive = zip(files);
await writeFile(new URL("orzeta-photos.zip", out), archive);
console.log("ok", files.length, "photos,", size(archive.length));

// The bundled Chromium if installed (npx playwright install chromium), otherwise Microsoft Edge.
const browser = await chromium.launch().catch(() => chromium.launch({ channel: "msedge" }));
let source = await readFile(list, "utf8");
const sizes = Object.fromEntries([...source.matchAll(/"?([\w-]+)"?: "([\d.]+ [KM]B)"/g)].map((m) => [m[1], m[2]]));
async function print(locale) {
  const page = await browser.newPage();
  const url = `${base}/${locale}/packaged-products/sales-kit/sheet`;
  const res = await page.goto(url, { waitUntil: "networkidle" });
  if (!res?.ok()) throw new Error(`${url} answered ${res?.status()}`);
  await page.evaluate(() => document.fonts.ready);
  await page.emulateMedia({ media: "print" });
  // A text longer than the page would be cut in the PDF.
  if (await page.locator(".spec-sheet").evaluate((s) => s.scrollHeight > s.clientHeight + 2)) console.warn(`${locale}: too much text for one page`);
  const file = fileURLToPath(new URL(`orzeta-product-sheet-${locale}.pdf`, out));
  await page.pdf({ path: file, format: "A4", printBackground: true, preferCSSPageSize: true, pageRanges: "1", tagged: true });
  sizes[locale] = size((await stat(file)).size);
  console.log("ok", locale, sizes[locale]);
  await page.close();
}
// Three at a time: quick, and light on the computer.
const asked = process.argv.slice(2);
const queue = locales.filter((l) => asked.length === 0 || asked.includes(l));
await Promise.all([1, 2, 3].map(async () => { while (queue.length) await print(queue.shift()); }));
await browser.close();

const line = locales.map((l) => `${l.includes("-") ? `"${l}"` : l}: "${sizes[l] ?? ""}"`).join(", ");
source = source.replace(/(kitZipSize = )"[^"]*"/, `$1"${size(archive.length)}"`).replace(/(sheetSizes: Record<Locale, string> = \{\r?\n) {2}.*(\r?\n\};)/, `$1  ${line},$2`);
await writeFile(list, source);
