import type { Metadata } from "next";
import { LeadForm } from "@/components/forms/LeadForm";
import { Section, Ticks } from "@/components/site/blocks";
import { SubPage } from "@/components/site/SubPage";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/newsletter";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** The buyer newsletter: a short email with harvest news and the oil available now, sent by the OLIVED team. */
export default async function NewsletterPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const n = copy.leads.newsletter;

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      eyebrow={n.eyebrow}
      title={n.title}
      lead={n.lead}
      actions={{ primary: { href: "#subscribe", label: n.submit }, secondary: { href: href("/harvest-report"), label: copy.routes.harvestReport.name } }}
      cta={{
        title: copy.leads.fairs.title,
        text: copy.leads.fairs.lead,
        primary: { href: href("/trade-fairs"), label: copy.leads.fairs.submit },
        secondary: { href: href("/harvest-report"), label: copy.routes.harvestReport.name },
      }}
    >
      <Section id="subscribe">
        <div className="ux-sample-grid ux-lead-grid">
          <div>
            <h2 className="s-h3">{n.getsTitle}</h2>
            <Ticks items={n.gets} />
          </div>
          <div>
            <h2 className="s-h3">{n.formTitle}</h2>
            <LeadForm kind="newsletter" t={t.form} l={copy.leads.form} submit={n.submit} done={n.done} />
          </div>
        </div>
      </Section>
    </SubPage>
  );
}
