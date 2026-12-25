/**
 * Prints every specification sheet (14 languages x 2 grades) to documents/spec-sheets, outside the website: the sales team sends them on request.
 * Run with the site running: `npm run dev` in one terminal, then `npm run spec-sheets`.
 * Some languages only: npm run spec-sheets -- fr de
 * Another address: SITE_URL=http://localhost:4000 npm run spec-sheets
 */
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const base = process.env.SITE_URL ?? "http://localhost:3000";
const locales = ["en", "fr", "de", "es", "it", "pt", "nl", "tr", "ar", "ja", "ru", "zh-Hant", "zh-Hans", "ko"];
const grades = ["extra-virgin", "organic-extra-virgin"];
const out = new URL("../documents/spec-sheets/", import.meta.url);

await mkdir(out, { recursive: true });
// The bundled Chromium if installed (npx playwright install chromium), otherwise Microsoft Edge.
const browser = await chromium.launch().catch(() => chromium.launch({ channel: "msedge" }));
const page = await browser.newPage();
const asked = process.argv.slice(2);
for (const locale of locales.filter((l) => asked.length === 0 || asked.includes(l))) {
  for (const grade of grades) {
    const url = `${base}/${locale}/bulk-olive-oil/${grade}/spec-sheet`;
    const res = await page.goto(url, { waitUntil: "networkidle" });
    if (!res?.ok()) throw new Error(`${url} answered ${res?.status()}`);
    await page.evaluate(() => document.fonts.ready);
    const file = new URL(`${locale}-${grade}.pdf`, out);
    await page.pdf({ path: fileURLToPath(file), format: "A4", printBackground: true, preferCSSPageSize: true, pageRanges: "1" });
    console.log("ok", `${locale}-${grade}.pdf`);
  }
}
await browser.close();
