import type { Metadata } from "next";
import { Section } from "@/components/site/blocks";
import { Button } from "@/components/site/ui";
import { SubPage } from "@/components/site/SubPage";
import { documents } from "@/content/catalog";
import { fill } from "@/content/copy";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/quality/documents";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

export default async function DocumentsPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const c = copy.qualityDocuments;
  const request = (name: string) => contactHref(href, { topic: fill(copy.contactTopics.document, { document: name }) });

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      eyebrow={c.eyebrow}
      title={c.title}
      lead={c.lead}
      cta={{ title: t.quality.cta.title, text: t.quality.cta.text, primary: { href: request(c.items.dossier.name), label: copy.ui.requestDocument } }}
    >
      <Section id="documents">
        <ul className="s-docs">
          {documents.map((id) => {
            const doc = c.items[id];
            return (
              <li key={id}>
                <div>
                  <h2 className="s-h3">{doc.name}</h2>
                  <p>{doc.text}</p>
                </div>
                <Button href={request(doc.name)} label={copy.ui.requestDocument} variant="ghost" />
              </li>
            );
          })}
        </ul>
      </Section>
    </SubPage>
  );
}
