import type { Metadata } from "next";
import { MarketReport, REPORT_PATH } from "@/components/site/MarketReport";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(REPORT_PATH);
}

/** The newest monthly market report. The earlier ones keep their own address under this page. */
export default async function MarketReportPage() {
  return <MarketReport ctx={await getPageContext()} />;
}
