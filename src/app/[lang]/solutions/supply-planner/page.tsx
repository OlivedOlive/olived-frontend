import type { Metadata } from "next";
import { InfoSection, Tips } from "@/components/site/FactBlocks";
import { SupplyPlanner } from "@/components/site/SupplyPlanner";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/solutions/supply-planner";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Buyer tool: the oil of a whole year, delivery by delivery, with the day to order each one. */
export default async function SupplyPlannerPage() {
  const ctx = await getPageContext();
  const { copy, href, locale } = ctx;
  const c = copy.supplyPlanner;
  const eyebrow = copy.orderPlanner.eyebrow;
  const topic = copy.routes.supplyPlanner.name;
  return (
    <ToolPage ctx={ctx} path={PATH} block={{ ...c, eyebrow }} anchor={{ href: "#planner", label: copy.landedCost.planTitle }} app>
      <InfoSection id="planner" n={1} eyebrow={eyebrow} title={topic}>
        <SupplyPlanner
          l={c}
          order={copy.orderPlanner}
          print={copy.purchaseSpec.print}
          tool={copy.landedCost}
          locale={locale}
          contact={{ bulk: contactHref(href, { interest: "bulk", topic }), packaged: contactHref(href, { interest: "packaged", topic }), privateLabel: contactHref(href, { interest: "privateLabel", topic }) }}
        />
      </InfoSection>
      <InfoSection id="tips" n={2} eyebrow={eyebrow} title={copy.guides.tipsTitle} tinted>
        <Tips items={c.tips} />
      </InfoSection>
      <NextPages ctx={ctx} n={3} pages={["/harvest-watch", "/solutions/order-planner", "/bulk-olive-oil/container-planner"]} />
    </ToolPage>
  );
}
