import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MarketReport, REPORT_PATH, reportMonthName } from "@/components/site/MarketReport";
import { fill } from "@/content/copy";
import { alternates, localizeHref } from "@/i18n/config";
import { FIRST_REPORT, reportMonths } from "@/lib/market-prices";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";

type Props = PageProps<"/[lang]/market-report/[month]">;

export async function generateStaticParams() {
  const months = await reportMonths();
  return (months.length > 0 ? months : [FIRST_REPORT]).map((month) => ({ month }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { month } = await params;
  const months = await reportMonths();
  const base = await sectionPageMetadata(REPORT_PATH);
  // The newest report is the main page itself: search engines keep that address.
  if (!months.includes(month) || month === months[0]) return base;
  const { locale, copy } = await getPageContext();
  const name = reportMonthName(month, locale);
  const title = fill(copy.marketReport.title, { month: name });
  const description = fill(copy.marketReport.lead, { month: name });
  const path = `${REPORT_PATH}/${month}`;
  return { ...base, title, description, alternates: alternates(locale, path), openGraph: { ...base.openGraph, title, description, url: localizeHref(locale, path) } };
}

/** A month published after the build is rendered on its first visit. */
export const instant = false;

export default async function MonthReportPage({ params }: Props) {
  const { month } = await params;
  const months = await reportMonths();
  // Without any figures (the source is down) the page says so instead of answering "not found".
  if (!/^\d{4}-\d{2}$/.test(month) || (months.length > 0 && !months.includes(month))) notFound();
  return <MarketReport ctx={await getPageContext()} month={month} />;
}
