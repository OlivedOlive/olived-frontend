import type { Metadata } from "next";
import { LeadForm } from "@/components/forms/LeadForm";
import { FactPoints, InfoSection } from "@/components/site/FactBlocks";
import { InfoPage } from "@/components/site/InfoPage";
import { NextPages } from "@/components/site/ToolPage";
import { harvestReport } from "@/content/catalog";
import { fill } from "@/content/copy";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/harvest-report";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/**
 * The yearly harvest report: a short PDF the OLIVED team writes after each harvest. The buyer
 * leaves an email to receive it; nothing on the page states figures before the team does.
 */
export default async function HarvestReportPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const h = copy.leads.harvest;
  const { season } = harvestReport;

  return (
    <InfoPage
      path={PATH}
      ctx={ctx}
      eyebrow={fill(h.eyebrow, { season })}
      title={h.title}
      lead={h.lead}
      actions={{ primary: { href: "#get", label: h.formTitle }, secondary: { href: href("/newsletter"), label: copy.routes.newsletter.name } }}
      end={{
        title: copy.leads.newsletter.title,
        text: copy.leads.newsletter.lead,
        primary: { href: href("/newsletter"), label: copy.leads.newsletter.submit },
        secondary: { href: href("/trade-fairs"), label: copy.routes.tradeFairs.name },
      }}
    >
      <InfoSection id="covers" n={1} eyebrow={h.formTitle} title={h.coversTitle}>
        <FactPoints items={h.covers} />
      </InfoSection>

      <InfoSection id="get" n={2} eyebrow={h.formTitle} title={h.formTitle} lead={fill(h.status, { season })}>
        <div className="info-form">
          <LeadForm kind="harvest" t={t.form} l={copy.leads.form} submit={h.submit} done={fill(h.done, { season })} />
        </div>
      </InfoSection>

      <NextPages ctx={ctx} n={3} pages={["/market-prices", "/tunisian-olive-oil", "/trade-fairs"]} />
    </InfoPage>
  );
}
