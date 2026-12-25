import { TUNISIA } from "@/content/buyer-tools";
import { HARVEST } from "@/content/market-news";
import { countryName } from "@/lib/route-names";

/** The tables of /tunisian-olive-oil/data as CSV files, from the same figures as the page. */
const FILES: Record<string, () => (string | number)[][]> = {
  "tunisia-olive-oil-seasons.csv": () => [
    ["season", "production_tonnes", "exports_tonnes", "status", "source"],
    ...TUNISIA.years.map((y) => [y.season, y.production, y.exports, y.forecast ? "forecast" : "estimate", TUNISIA.source.name]),
  ],
  "olive-oil-harvest-by-country.csv": () => [
    ["country", `harvest_${HARVEST.lastSeason}_1000_tonnes`, `harvest_${HARVEST.season}_1000_tonnes`, "source"],
    ...HARVEST.countries.map((c) => [countryName(c.code, "en"), c.before, c.now, HARVEST.sources[0].name]),
  ],
};

export function generateStaticParams() {
  return Object.keys(FILES).map((file) => ({ file }));
}

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const rows = Object.hasOwn(FILES, file) ? FILES[file] : undefined;
  if (!rows) return new Response("Not found", { status: 404 });
  const cell = (v: string | number) => (/[",\n]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : String(v));
  // The mark at the start tells spreadsheets that the file is UTF-8.
  const body = `\uFEFF${rows().map((r) => r.map(cell).join(",")).join("\r\n")}\r\n`;
  return new Response(body, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${file}"` } });
}
