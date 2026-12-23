import type { Metadata } from "next";
import { FactCards, InfoSection, Sources, Tips } from "@/components/site/FactBlocks";
import { LotVerify } from "@/components/site/LotVerify";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { AUDIT_SOURCE } from "@/content/trade-facts";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/quality/check-a-lot";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** The lot number goes to the quality team, who answer by hand; then how to compare the papers with the goods. */
export default async function CheckALotPage() {
  const ctx = await getPageContext();
  const { copy, href } = ctx;
  const c = copy.lotCheck;
  const form = copy.trustCentre;
  const eyebrow = copy.certificate.eyebrow;
  return (
    <ToolPage ctx={ctx} path={PATH} block={{ ...c, eyebrow }} anchor={{ href: "#check", label: form.verifyTitle }}>
      <InfoSection id="check" n={1} eyebrow={eyebrow} title={form.verifyTitle} lead={c.note}>
        <div className="calc-card lot-card">
          <LotVerify contactHref={href("/contact")} topic={form.verifyTopic} label={form.lotLabel} placeholder={form.lotPlaceholder} button={form.verifyButton} />
        </div>
      </InfoSection>
      <InfoSection id="answer" n={2} eyebrow={eyebrow} title={c.getTitle} tinted>
        <FactCards items={c.gets} />
      </InfoSection>
      <InfoSection id="compare" n={3} eyebrow={eyebrow} title={c.matchTitle}>
        <Tips items={c.match} />
      </InfoSection>
      <InfoSection id="why" n={4} eyebrow={eyebrow} title={c.whyTitle} tinted>
        <p className="co-text">{c.why}</p>
        <div className="fact-sources"><Sources items={[AUDIT_SOURCE]} /></div>
      </InfoSection>
      <NextPages ctx={ctx} n={5} pages={["/quality/certificate-of-analysis", "/quality/traceability", "/quality/grade-checker"]} />
    </ToolPage>
  );
}
