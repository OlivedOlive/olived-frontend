import type { Metadata } from "next";
import { Cards, Section, Steps } from "@/components/site/blocks";
import { ExportFacts } from "@/components/site/ExportFacts";
import { SubPage } from "@/components/site/SubPage";
import { bulkFormats } from "@/content/catalog";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/global-export";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Export: what OLIVED ships, how, on which terms and with which documents. */
export default async function GlobalExportPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const b = copy.business;
  const f = t.bulk.formats;
  const docs = copy.qualityDocuments.items;
  const quote = contactHref(href, { interest: "bulk" });

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      eyebrow={copy.routes.globalExport.name}
      title={b.pages.exportTitle}
      lead={b.pages.exportLead}
      actions={{
        primary: { href: quote, label: copy.ui.requestQuote },
        secondary: { href: href("/bulk-olive-oil/calculator"), label: copy.routes.bulkCalculator.name },
      }}
      cta={{ title: b.quote.title, text: b.quote.text, primary: { href: quote, label: copy.ui.requestQuote } }}
    >
      <Section id="facts">
        <ExportFacts />
      </Section>

      <Section id="formats" tone="cream" title={b.export.formats}>
        <Cards
          items={bulkFormats.map((format, i) => ({
            title: f.items[i]!.name,
            kicker: f.items[i]!.capacity,
            text: `${f.labels.best}: ${f.items[i]!.best}`,
            href: `${href("/bulk-olive-oil/formats")}#${format.id}`,
            image: format.photo,
            imageAlt: f.items[i]!.alt,
          }))}
        />
      </Section>

      <Section id="documents" title={b.export.documents} lead={copy.qualityDocuments.lead}>
        <Cards
          items={[docs.specSheet, docs.coa, docs.organicCert, docs.fdaRegistration, docs.dossier, docs.originCert].map((d) => ({ title: d.name, text: d.text }))}
        />
      </Section>

      <Section id="process" tone="cream" title={t.bulk.process.title}>
        <Steps items={t.bulk.process.steps} />
      </Section>
    </SubPage>
  );
}
