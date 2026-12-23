import Link from "next/link";
import { Bars, Box, number, Stat } from "@/components/studio/AdminParts";
import { isLocale, localeLabel } from "@/i18n/config";
import { apiGet } from "@/lib/studio/api";

type Count = { views: number; visitors: number };
export type Visits = {
  days: number;
  total: Count & { enquiries: number; won: number };
  earlier: Count & { enquiries: number };
  perDay: (Count & { day: string })[];
  countries: (Count & { country: string })[]; sources: (Count & { source: string })[]; languages: (Count & { locale: string })[]; pages: (Count & { path: string })[];
  enquiryLandings: { path: string; value: number }[]; enquiryPages: { path: string; value: number }[];
  priceAlerts: number;
};
const PERIODS = [[7, "7 days"], [30, "30 days"], [90, "3 months"], [365, "1 year"]] as const;

const countries = new Intl.DisplayNames("en", { type: "region" });
const countryName = (code: string) => (code ? (countries.of(code) ?? code) : "Not known");
const pageName = (path: string) => (path === "/" ? "Home" : path);
const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** "+12% on the 30 days before"; nothing to compare with says so. */
function change(now: number, before: number, days: number) {
  if (!before) return "no earlier figures";
  const percent = Math.round((now / before - 1) * 100);
  return `${percent > 0 ? "+" : ""}${percent}% on the ${days} days before`;
}

/** One column for each day, or for each week over a long period. The number shows on hover and focus. */
function Days({ rows }: { rows: Visits["perDay"] }) {
  const step = rows.length > 100 ? 7 : 1;
  const columns = Array.from({ length: Math.ceil(rows.length / step) }, (_, i) => {
    const part = rows.slice(i * step, (i + 1) * step);
    return { from: part[0]!.day, to: part.at(-1)!.day, visitors: part.reduce((n, d) => n + d.visitors, 0), views: part.reduce((n, d) => n + d.views, 0) };
  });
  const max = Math.max(1, ...columns.map((c) => c.visitors));
  const label = (c: (typeof columns)[number]) => (c.from === c.to ? day(c.from) : `${day(c.from)} – ${day(c.to)}`);
  return (
    <figure className="admin-days">
      <div className="admin-days-plot" aria-hidden="true">
        <span className="admin-days-max">{number(max)}</span>
        {columns.map((c, i) => (
          <span key={c.from} className="admin-day" data-tip={`${label(c)}: ${number(c.visitors)} visitors, ${number(c.views)} pages`} data-side={i > columns.length / 2 ? "end" : "start"}>
            <i style={{ height: `${(c.visitors / max) * 100}%` }} />
          </span>
        ))}
      </div>
      <p className="admin-days-axis" aria-hidden="true"><span>{day(rows[0]!.day)}</span><span>{day(rows.at(-1)!.day)}</span></p>
      <table className="sr-only">
        <caption>Visitors {step === 7 ? "by week" : "by day"}</caption>
        <tbody>{columns.map((c) => <tr key={c.from}><th>{label(c)}</th><td>{c.visitors}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}

/** Who visits the website: countries, pages, where people come from, and which pages bring requests. */
export async function AdminVisitors({ query }: { query: Record<string, string | string[] | undefined> }) {
  const days = PERIODS.find(([d]) => String(d) === query.days)?.[0] ?? 30;
  const v = await apiGet<Visits>(`/admin/visits?days=${days}`).catch(() => null);
  if (!v) {
    return <p className="admin-alert" role="status">⚠ The visits could not be loaded. Run <code>npm run db:deploy</code> in olived-backend to create their table.</p>;
  }
  const rate = v.total.visitors ? `${((v.total.enquiries / v.total.visitors) * 100).toFixed(1)}% of visitors` : "–";
  return (
    <div className="grid gap-4">
      <nav className="flex flex-wrap gap-1.5" aria-label="Period">
        {PERIODS.map(([d, label]) => (
          <Link key={d} href={`?tab=visitors${d === 30 ? "" : `&days=${d}`}`} scroll={false} className="admin-chip" aria-current={days === d ? "true" : undefined}>{label}</Link>
        ))}
      </nav>
      <div className="admin-stats">
        <Stat label="Visitors" value={number(v.total.visitors)} note={change(v.total.visitors, v.earlier.visitors, days)} />
        <Stat label="Pages opened" value={number(v.total.views)} note={change(v.total.views, v.earlier.views, days)} />
        <Stat label="Requests" value={number(v.total.enquiries)} note={v.total.enquiries ? rate : change(0, v.earlier.enquiries, days)} />
        <Stat label="Won" value={number(v.total.won)} note="of these requests" />
        <Stat label="Price alerts" value={number(v.priceAlerts)} note="active now" />
      </div>
      <Box title={days === 365 ? "Visitors by week" : "Visitors by day"}><Days rows={v.perDay} /></Box>
      <div className="admin-boxes">
        <Box title="Countries (visitors)"><Bars label="Visitors by country" rows={v.countries.map((c) => ({ label: countryName(c.country), value: c.visitors }))} /></Box>
        <Box title="Most read pages"><Bars label="Pages opened" rows={v.pages.map((p) => ({ label: pageName(p.path), value: p.views }))} /></Box>
        <Box title="Came from"><Bars label="Visitors by website" rows={v.sources.filter((s) => s.visitors > 0).map((s) => ({ label: s.source || "Direct or unknown", value: s.visitors }))} /></Box>
        <Box title="First page of people who wrote"><Bars label="Requests by first page" rows={v.enquiryLandings.map((p) => ({ label: pageName(p.path), value: p.value }))} /></Box>
        <Box title="Page the request was sent from"><Bars label="Requests by page" rows={v.enquiryPages.map((p) => ({ label: pageName(p.path), value: p.value }))} /></Box>
        <Box title="Languages (pages opened)"><Bars label="Pages opened by language" rows={v.languages.map((l) => ({ label: isLocale(l.locale) ? localeLabel[l.locale].name : "Not known", value: l.views }))} /></Box>
      </div>
      <p className="text-xs text-mid">
        Counted without cookies. The country is an estimate from the time zone of the visitor&apos;s device. A person who comes back on another day counts again,
        and people whose browser asks not to be counted are left out.
      </p>
    </div>
  );
}
