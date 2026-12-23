import type { Metadata } from "next";
import { CompareOffers } from "@/components/site/CompareOffers";
import { InfoSection, Tips } from "@/components/site/FactBlocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/solutions/compare-offers";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Buyer tool: offers in different units and delivery terms, brought to one cost per litre. */
export default async function CompareOffersPage() {
  const ctx = await getPageContext();
  const { copy, href, locale } = ctx;
  const c = copy.compareOffers;
  const eyebrow = copy.orderPlanner.eyebrow;
  return (
    <ToolPage ctx={ctx} path={PATH} block={{ ...c, eyebrow }} anchor={{ href: "#compare", label: copy.landedCost.planTitle }} app>
      <InfoSection id="compare" n={1} eyebrow={eyebrow} title={copy.routes.compareOffers.name}>
        <CompareOffers l={c} tool={copy.landedCost} locale={locale} sizeLabel={copy.bottling.size} quoteHref={contactHref(href, { interest: "bulk", topic: copy.routes.compareOffers.name })} />
      </InfoSection>
      <InfoSection id="checks" n={2} eyebrow={eyebrow} title={c.checksTitle} tinted>
        <Tips items={c.checks} />
      </InfoSection>
      <NextPages ctx={ctx} n={3} pages={["/quality/certificate-of-analysis", "/solutions/landed-cost", "/bulk-olive-oil/purchase-specification", "/market-prices"]} />
    </ToolPage>
  );
}
