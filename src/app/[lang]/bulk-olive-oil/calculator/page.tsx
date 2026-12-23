import type { Metadata } from "next";
import { InfoSection } from "@/components/site/FactBlocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { VolumeCalculator } from "@/components/site/VolumeCalculator";
import { fill } from "@/content/copy";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/bulk-olive-oil/calculator";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Buyer tools: volume, unit, carton, pallet and container estimates for planning an order. */
export default async function BulkCalculatorPage() {
  const ctx = await getPageContext();
  const { t, copy, href, locale } = ctx;
  const c = copy.calculator;
  const quote = contactHref(href, { interest: "bulk", topic: fill(copy.contactTopics.quote, { product: c.title }) });

  return (
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: "#calculator", label: copy.routes.bulkCalculator.name }} app>
      <InfoSection id="calculator" n={1} eyebrow={c.eyebrow} title={copy.routes.bulkCalculator.name}>
        <VolumeCalculator l={c} locale={locale} formats={t.bulk.formats.items.map((f) => f.name)} quoteHref={quote} />
      </InfoSection>

      <NextPages ctx={ctx} n={2} pages={["/bulk-olive-oil/container-planner", "/bulk-olive-oil/formats", "/bulk-olive-oil/how-to-buy"]} />
    </ToolPage>
  );
}
