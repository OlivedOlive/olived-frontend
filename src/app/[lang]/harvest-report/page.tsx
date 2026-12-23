import type { Metadata } from "next";
import { LeadForm } from "@/components/forms/LeadForm";
import { Section, Ticks } from "@/components/site/blocks";
import { SubPage } from "@/components/site/SubPage";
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
    <SubPage
      path={PATH}
      ctx={ctx}
      eyebrow={fill(h.eyebrow, { season })}
      title={h.title}
      lead={h.lead}
      actions={{ primary: { href: "#get", label: h.formTitle }, secondary: { href: href("/newsletter"), label: copy.routes.newsletter.name } }}
      cta={{
        title: copy.leads.newsletter.title,
        text: copy.leads.newsletter.lead,
        primary: { href: href("/newsletter"), label: copy.leads.newsletter.submit },
        secondary: { href: href("/trade-fairs"), label: copy.routes.tradeFairs.name },
      }}
    >
      <Section id="get">
        <div className="ux-sample-grid ux-lead-grid">
          <div>
            <h2 className="s-h3">{h.coversTitle}</h2>
            <Ticks items={h.covers} />
            <p className="s-callout" role="note">{fill(h.status, { season })}</p>
          </div>
          <div>
            <h2 className="s-h3">{h.formTitle}</h2>
            <LeadForm kind="harvest" t={t.form} l={copy.leads.form} submit={h.submit} done={fill(h.done, { season })} />
          </div>
        </div>
      </Section>
    </SubPage>
  );
}
