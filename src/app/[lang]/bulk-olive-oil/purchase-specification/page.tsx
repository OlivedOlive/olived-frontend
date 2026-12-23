import type { Metadata } from "next";
import { InfoSection } from "@/components/site/FactBlocks";
import { PurchaseSpec } from "@/components/site/PurchaseSpec";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { EVOO_LIMITS } from "@/content/catalog";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/bulk-olive-oil/purchase-specification";
const DOCS = ["coa", "specSheet", "originCert", "shippingDocs", "organicCert"] as const;

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Buyer tool: a purchase specification to print, or to send with the enquiry form. */
export default async function PurchaseSpecificationPage() {
  const ctx = await getPageContext();
  const { copy, href, locale } = ctx;
  const c = copy.purchaseSpec;
  const eyebrow = copy.orderPlanner.eyebrow;
  const topic = copy.routes.purchaseSpec.name;
  const docs = Object.fromEntries(DOCS.map((d) => [d, copy.qualityDocuments.items[d].name])) as Record<(typeof DOCS)[number], string>;
  const limits = Object.fromEntries(EVOO_LIMITS.map((x) => [x.key, copy.qualityLaboratory.limits[x.key].name]));
  return (
    <ToolPage ctx={ctx} path={PATH} block={{ ...c, eyebrow }} anchor={{ href: "#builder", label: c.formTitle }} app>
      <InfoSection id="builder" n={1} eyebrow={eyebrow} title={c.title}>
        <PurchaseSpec
          l={c}
          locale={locale}
          loads={copy.containerPlanner.loads}
          docNames={docs}
          limitNames={limits}
          contact={{
            conventional: contactHref(href, { interest: "bulk", grade: "Conventional", topic }),
            organic: contactHref(href, { interest: "bulk", grade: "Organic", topic }),
          }}
        />
      </InfoSection>
      <NextPages ctx={ctx} n={2} pages={["/quality/certificate-of-analysis", "/guides/incoterms-for-olive-oil", "/bulk-olive-oil/container-planner"]} />
    </ToolPage>
  );
}
