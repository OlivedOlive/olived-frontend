import type { Metadata } from "next";
import { LeadForm } from "@/components/forms/LeadForm";
import { FactPoints, InfoSection } from "@/components/site/FactBlocks";
import { InfoPage } from "@/components/site/InfoPage";
import { NextPages } from "@/components/site/ToolPage";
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
    <InfoPage
      path={PATH}
      ctx={ctx}
      eyebrow={n.eyebrow}
      title={n.title}
      lead={n.lead}
      actions={{ primary: { href: "#subscribe", label: n.submit }, secondary: { href: href("/harvest-report"), label: copy.routes.harvestReport.name } }}
      end={{
        title: copy.leads.fairs.title,
        text: copy.leads.fairs.lead,
        primary: { href: href("/trade-fairs"), label: copy.leads.fairs.submit },
        secondary: { href: href("/harvest-report"), label: copy.routes.harvestReport.name },
      }}
    >
      <InfoSection id="gets" n={1} eyebrow={n.eyebrow} title={n.getsTitle}>
        <FactPoints items={n.gets} />
      </InfoSection>

      <InfoSection id="subscribe" n={2} eyebrow={n.eyebrow} title={n.formTitle}>
        <div className="info-form">
          <LeadForm kind="newsletter" t={t.form} l={copy.leads.form} submit={n.submit} done={n.done} />
        </div>
      </InfoSection>

      <NextPages ctx={ctx} n={3} pages={["/harvest-report", "/market-prices", "/bulk-olive-oil"]} />
    </InfoPage>
  );
}
