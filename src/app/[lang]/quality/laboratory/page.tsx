import type { Metadata } from "next";
import { Section, Steps, Table } from "@/components/site/blocks";
import { SubPage } from "@/components/site/SubPage";
import { EVOO_LIMITS } from "@/content/catalog";
import { fill } from "@/content/copy";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/quality/laboratory";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

export default async function LaboratoryPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const c = copy.qualityLaboratory;
  const coa = contactHref(href, { interest: "general", topic: fill(copy.contactTopics.document, { document: copy.qualityDocuments.items.coa.name }) });
  // The last four steps, from filtration to traceability: the controls after milling.
  const controls = t.quality.process.steps.slice(4);

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      eyebrow={c.eyebrow}
      title={c.title}
      lead={c.lead}
      actions={{ primary: { href: coa, label: copy.ui.requestDocument } }}
      cta={{ title: t.quality.cta.title, text: t.quality.cta.text, primary: { href: coa, label: copy.ui.requestDocument } }}
      structuredData={[
        {
          "@type": "DefinedTermSet",
          name: c.tableTitle,
          hasDefinedTerm: EVOO_LIMITS.map((l) => ({
            "@type": "DefinedTerm",
            name: c.limits[l.key].name,
            description: `${c.limits[l.key].meaning} ${l.limit}${l.unit ? ` ${l.unit}` : ""}`,
          })),
        },
      ]}
    >
      <Section id="limits" title={c.tableTitle}>
        <Table
          caption={c.tableTitle}
          head={[c.columns.parameter, c.columns.limit, c.columns.meaning]}
          rows={EVOO_LIMITS.map((l) => [
            c.limits[l.key].name,
            <span key="v" className="s-num" dir="ltr">{l.limit}{l.unit && ` ${l.unit}`}</span>,
            c.limits[l.key].meaning,
          ])}
          note={c.tableNote}
        />
      </Section>

      <Section id="controls" tone="cream" title={c.processTitle} lead={t.quality.process.lead}>
        <Steps items={controls} />
      </Section>
    </SubPage>
  );
}
