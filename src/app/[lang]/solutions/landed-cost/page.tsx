import type { Metadata } from "next";
import { InfoSection, Tips } from "@/components/site/FactBlocks";
import { LandedCost } from "@/components/site/LandedCost";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/solutions/landed-cost";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Buyer tool: from the price of an offer to the cost at the buyer's door. */
export default async function LandedCostPage() {
  const ctx = await getPageContext();
  const { copy, href, locale } = ctx;
  const c = copy.landedCost;
  const eyebrow = copy.orderPlanner.eyebrow;
  return (
    <ToolPage ctx={ctx} path={PATH} block={{ ...c, eyebrow }} anchor={{ href: "#calculator", label: c.planTitle }} app>
      <InfoSection id="calculator" n={1} eyebrow={eyebrow} title={c.title}>
        <LandedCost l={c} locale={locale} sizeLabel={copy.bottling.size} quoteHref={contactHref(href, { interest: "bulk", topic: copy.routes.landedCost.name })} />
      </InfoSection>
      <InfoSection id="tips" n={2} eyebrow={eyebrow} title={copy.guides.tipsTitle} tinted>
        <Tips items={c.tips} />
      </InfoSection>
      <NextPages ctx={ctx} n={3} pages={["/global-export/import-duties", "/global-export/duty-free-quotas", "/guides/incoterms-for-olive-oil"]} />
    </ToolPage>
  );
}
