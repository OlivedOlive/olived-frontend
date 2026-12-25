import type { Metadata } from "next";
import { FactCards, InfoSection } from "@/components/site/FactBlocks";
import { Faq } from "@/components/site/blocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { SupplierFile } from "@/components/site/TopicTools";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/quality/supplier-file";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** What a quality team needs to approve a supplier. Nothing is published here: the buyer asks, OLIVED sends. */
export default async function SupplierFilePage() {
  const ctx = await getPageContext();
  const { copy, href } = ctx;
  const c = copy.topics.supplierFile;
  return (
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: "#documents", label: c.toolTitle }}>
      <InfoSection id="documents" n={1} eyebrow={c.eyebrow} title={c.name}>
        <SupplierFile l={c} contact={contactHref(href, { interest: "general", topic: c.name })} />
      </InfoSection>
      <InfoSection id="steps" n={2} eyebrow={c.eyebrow} title={c.pointsTitle} tinted>
        <FactCards numbered items={c.points} />
      </InfoSection>
      <InfoSection id="questions" n={3} eyebrow={c.eyebrow} title={copy.topics.questions}>
        <Faq items={c.faq} />
      </InfoSection>
      <NextPages ctx={ctx} n={4} pages={["/quality/certifications", "/quality/traceability", "/buyers/supermarkets"]} />
    </ToolPage>
  );
}
