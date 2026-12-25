/**
 * Prints the company presentation in the 14 languages to public/downloads/presentation, and writes the
 * size of each file to src/content/presentation.ts. Run it again when a text or a figure of the site changes.
 * Run with the site running: `npm run dev` in one terminal, then `npm run presentation`.
 * Some languages only: npm run presentation -- fr de
 * Another address: SITE_URL=http://localhost:4000 npm run presentation
 */
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const base = process.env.SITE_URL ?? "http://localhost:3000";
const locales = ["en", "fr", "de", "es", "it", "pt", "nl", "tr", "ar", "ja", "ru", "zh-Hant", "zh-Hans", "ko"];
const out = new URL("../public/downloads/presentation/", import.meta.url);
const list = new URL("../src/content/presentation.ts", import.meta.url);

await mkdir(out, { recursive: true });
// The bundled Chromium if installed (npx playwright install chromium), otherwise Microsoft Edge.
const browser = await chromium.launch().catch(() => chromium.launch({ channel: "msedge" }));
const sizes = Object.fromEntries([...(await readFile(list, "utf8")).matchAll(/"?([\w-]+)"?: "([\d.]+ MB)"/g)].map((m) => [m[1], m[2]]));
async function print(locale) {
  const page = await browser.newPage();
  // Photos as JPEG: a PDF keeps those as they are, and stores WebP and AVIF several times larger. The
  // bottles have a transparent background, which JPEG cannot hold.
  await page.route(/_next\/image/, (route) => {
    const see = /logo|orzeta/i.test(decodeURIComponent(route.request().url())) ? {} : { accept: "image/jpeg" };
    return route.continue({ headers: { ...route.request().headers(), ...see } });
  });
  const url = `${base}/${locale}/company-presentation/slides`;
  const res = await page.goto(url, { waitUntil: "networkidle" });
  if (!res?.ok()) throw new Error(`${url} answered ${res?.status()}`);
  await page.evaluate(() => document.fonts.ready);
  // A text longer than its slide would be cut in the PDF.
  const full = await page.locator(".deck-slide").evaluateAll((slides) => slides.filter((s) => [...s.querySelectorAll(".deck-main")].some((m) => m.scrollHeight > m.clientHeight + 2)).map((s) => s.dataset.page));
  if (full.length) console.warn(`${locale}: too much text on slide ${full.join(", ")}`);
  const file = fileURLToPath(new URL(`olived-company-presentation-${locale}.pdf`, out));
  await page.pdf({ path: file, printBackground: true, preferCSSPageSize: true, tagged: true });
  sizes[locale] = `${((await stat(file)).size / 1024 / 1024).toFixed(1)} MB`;
  console.log("ok", locale, sizes[locale]);
  await page.close();
}
// Three at a time: quick, and light on the computer.
const asked = process.argv.slice(2);
const queue = locales.filter((l) => asked.length === 0 || asked.includes(l));
await Promise.all([1, 2, 3].map(async () => { while (queue.length) await print(queue.shift()); }));
await browser.close();

const source = await readFile(list, "utf8");
const line = locales.map((l) => `${l.includes("-") ? `"${l}"` : l}: "${sizes[l]}"`).join(", ");
await writeFile(list, source.replace(/(= \{\r?\n) {2}.*(\r?\n\};)/, `$1  ${line},$2`));
