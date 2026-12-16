import type { Metadata } from "next";
import { Section } from "@/components/site/blocks";
import { SubPage } from "@/components/site/SubPage";
import { Button } from "@/components/site/ui";
import { documentsIn, type DocumentCategory } from "@/content/evidence";
import { fill } from "@/content/copy";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/quality/documents";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Pages that answer the questions behind the export documents: procedure, logistics, label rules. */
const EXPORT_GUIDES = [
  ["/bulk-olive-oil/how-to-buy", "bulkBuying"],
  ["/bulk-olive-oil/formats", "bulkFormats"],
  ["/private-label/markets", "privateLabelMarkets"],
] as const;

/**
 * The one document library, in two parts: certificates and technical documents (#technical, linked
 * from Quality) and export documentation (#export, linked from Global Export). Each document shows
 * its state; files are offered only where they exist.
 */
export default async function DocumentsPage() {
  const ctx = await getPageContext();
  const { t, copy, href, locale } = ctx;
  const c = copy.qualityDocuments;
  const request = (name: string) => contactHref(href, { interest: "general", topic: fill(copy.contactTopics.document, { document: name }) });

  const list = (category: DocumentCategory) => (
    <ul className="s-docs">
      {documentsIn(category).map((doc) => {
        const { name, text } = c.items[doc.key];
        return (
          <li key={doc.key}>
            <div>
              <h3 className="s-h3">{name}</h3>
              <p>{text}</p>
              <span className="doc-state" data-state={doc.status}>
                {c.states[doc.status]}
              </span>
            </div>
            {doc.files ? (
              <div className="s-docs-files">
                {doc.files(locale).map((f) => (
                  <a key={f.href} href={f.href} download className="ux-button ux-button-secondary" aria-label={`${t.form.options[f.grade === "organic" ? "Organic" : "Conventional"]} · PDF, ${name}, ${copy.commercial.download}`}>
                    <span>{t.form.options[f.grade === "organic" ? "Organic" : "Conventional"]} · PDF</span>
                    <i aria-hidden="true">↓</i>
                  </a>
                ))}
              </div>
            ) : (
              <Button href={request(name)} label={copy.ui.requestDocument} variant="ghost" />
            )}
          </li>
        );
      })}
    </ul>
  );

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      eyebrow={c.eyebrow}
      title={c.title}
      lead={c.lead}
      actions={{ primary: { href: "#technical", label: c.categories.technical.name }, secondary: { href: "#export", label: c.categories.export.name } }}
      cta={{ title: t.quality.cta.title, text: t.quality.cta.text, primary: { href: request(c.items.dossier.name), label: copy.ui.requestDocument } }}
    >
      <Section id="technical" title={c.categories.technical.name} lead={c.categories.technical.text}>
        {list("technical")}
        <p className="s-note">{c.statesNote}</p>
      </Section>
      <Section id="export" tone="cream" title={c.categories.export.name} lead={c.categories.export.text}>
        {list("export")}
        <div className="ux-actions">
          {EXPORT_GUIDES.map(([path, key]) => (
            <Button key={path} href={href(path)} label={copy.routes[key].name} variant="text" />
          ))}
        </div>
      </Section>
    </SubPage>
  );
}
