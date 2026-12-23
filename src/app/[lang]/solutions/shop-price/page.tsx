import type { Metadata } from "next";
import { InfoSection, Tips } from "@/components/site/FactBlocks";
import { ShopPrice } from "@/components/site/ShopPrice";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/solutions/shop-price";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Buyer tool: from the cost of a bottle to its price on the shelf, and back. */
export default async function ShopPricePage() {
  const ctx = await getPageContext();
  const { copy, href, locale } = ctx;
  const c = copy.shopPrice;
  const eyebrow = copy.orderPlanner.eyebrow;
  return (
    <ToolPage ctx={ctx} path={PATH} block={{ ...c, eyebrow }} anchor={{ href: "#calculator", label: copy.landedCost.planTitle }} app>
      <InfoSection id="calculator" n={1} eyebrow={eyebrow} title={copy.routes.shopPrice.name}>
        <ShopPrice l={c} tool={copy.landedCost} sizeLabel={copy.bottling.size} locale={locale} quoteHref={contactHref(href, { interest: "packaged", topic: copy.routes.shopPrice.name })} />
      </InfoSection>
      <InfoSection id="tips" n={2} eyebrow={eyebrow} title={copy.guides.tipsTitle} tinted>
        <Tips items={c.tips} />
      </InfoSection>
      <NextPages ctx={ctx} n={3} pages={["/solutions/landed-cost", "/private-label/white-label-or-private-label", "/packaged-products"]} />
    </ToolPage>
  );
}
