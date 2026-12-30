import type { Metadata } from "next";
import { TenderForm } from "@/components/forms/TenderForm";
import { FactCards, FactPoints, InfoSection } from "@/components/site/FactBlocks";
import { Faq } from "@/components/site/blocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/tender";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** A supermarket or an importer sends its own specification, and the export team answers it. */
export default async function TenderPage() {
  const ctx = await getPageContext();
  const { locale, t, copy } = ctx;
  const c = copy.topics.tender;
  return (
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: "#send", label: c.submit }}>
      <InfoSection id="send" n={1} eyebrow={c.eyebrow} title={c.formTitle}>
        <div className="info-form">
          <TenderForm locale={locale} t={t.form} q={copy.quote} c={c} />
        </div>
      </InfoSection>
      <InfoSection id="after" n={2} eyebrow={c.eyebrow} title={c.stepsTitle} tinted>
        <FactCards numbered items={c.steps} />
      </InfoSection>
      <InfoSection id="contains" n={3} eyebrow={c.eyebrow} title={c.containsTitle}>
        <FactPoints items={c.contains} />
      </InfoSection>
      <InfoSection id="questions" n={4} eyebrow={c.eyebrow} title={copy.topics.questions}>
        <Faq items={c.faq} />
      </InfoSection>
      <NextPages ctx={ctx} n={5} pages={["/bulk-olive-oil/purchase-specification", "/buyers/supermarkets", "/quality/supplier-file"]} />
    </ToolPage>
  );
}
