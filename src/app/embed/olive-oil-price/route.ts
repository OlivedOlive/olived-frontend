import type { NextRequest } from "next/server";
import { getSiteCopy } from "@/content/copy";
import { defaultLocale, intlLocale, isLocale, localeDir } from "@/i18n/config";
import { TRADE_SOURCE, tradePrices } from "@/lib/market-prices";
import { countryName } from "@/lib/route-names";
import { site } from "@/lib/site";

const COUNTRIES = ["TN", "ES", "IT"];
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * The price box other websites show in an iframe (/price-box gives the code): the newest monthly price
 * of Tunisia, Spain and Italy, with its source and a link to OLIVED. Plain HTML, no script and no
 * cookie; next.config.ts lets every site frame this address, and only this one.
 * ?lang= one of the site's languages, ?theme=dark.
 */
export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  const asked = query.get("lang") ?? "";
  const locale = isLocale(asked) ? asked : defaultLocale;
  const dark = query.get("theme") === "dark";
  const copy = await getSiteCopy(locale);
  const c = copy.priceBox;
  const trade = await tradePrices();
  const tag = intlLocale[locale];
  const euro = new Intl.NumberFormat(tag, { style: "currency", currency: "EUR" });
  const percent = new Intl.NumberFormat(tag, { style: "percent", maximumFractionDigits: 0, signDisplay: "exceptZero" });
  const month = new Intl.DateTimeFormat(tag, { month: "short", year: "numeric", timeZone: "UTC" });
  const rows = COUNTRIES.flatMap((code) => {
    const points = trade?.origins.find((s) => s.code === code)?.points;
    const last = points?.at(-1);
    if (!points || !last) return [];
    const before = points.find((p) => p.week === `${Number(last.week.slice(0, 4)) - 1}${last.week.slice(4)}`);
    return [`<tr><th scope="row">${esc(countryName(code, locale))}<small>${esc(month.format(new Date(last.week)))}</small></th><td><b dir="ltr">${esc(euro.format(last.price))}</b></td><td><span dir="ltr">${before ? esc(percent.format(last.price / before.price - 1)) : "–"}</span></td></tr>`];
  });
  const page = `${site.url}/${locale}/market-prices`;
  const html = `<!doctype html>
<html lang="${locale}" dir="${localeDir[locale]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(c.boxTitle)} · OLIVED</title>
<style>
*{box-sizing:border-box}
body{margin:0;font:15px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans",sans-serif;color:${dark ? "#eceee6" : "#1c1b17"};background:${dark ? "#171c12" : "#fff"}}
main{padding:16px 18px;border:1px solid ${dark ? "#3a4230" : "#ddd8cc"};border-radius:12px;min-height:100vh}
h1{margin:0;font-size:18px;line-height:1.25}
p{margin:4px 0 0;font-size:12.5px;color:${dark ? "#b9bfae" : "#5d594f"}}
table{width:100%;margin:10px 0;border-collapse:collapse;font-variant-numeric:tabular-nums}
thead th{font-size:12px;font-weight:400;color:${dark ? "#b9bfae" : "#5d594f"}}
th{text-align:start;font-weight:600}th small{display:block;font-weight:400;font-size:12px;color:${dark ? "#b9bfae" : "#5d594f"}}
td,thead th+th{padding-inline-start:12px;text-align:end}
tbody :is(th,td){padding-block:8px;border-top:1px solid ${dark ? "#3a4230" : "#e7e2d6"}}
b{font-size:19px}
footer{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 14px;font-size:12.5px}
a{color:${dark ? "#c8f169" : "#3f5f2f"}}
</style>
</head>
<body>
<main>
<h1>${esc(c.boxTitle)}</h1>
<p>${esc(c.boxUnit)}</p>
${rows.length ? `<table><thead><tr><th></th><th></th><th scope="col">${esc(copy.marketPrices.columns.yearAgo)}</th></tr></thead><tbody>${rows.join("")}</tbody></table>` : `<p>${esc(copy.marketPrices.error)}</p>`}
<footer><a href="${TRADE_SOURCE.replaceAll("&", "&amp;")}" target="_blank" rel="noopener">Eurostat</a><a href="${page}" target="_blank" rel="noopener" title="${esc(c.boxLink)}">OLIVED</a></footer>
</main>
</body>
</html>`;
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": rows.length ? "public, max-age=3600, stale-while-revalidate=86400" : "no-store" },
  });
}
