import type { Metadata } from "next";
import Image from "next/image";
import { Section, Table } from "@/components/site/blocks";
import { Button } from "@/components/site/ui";
import { SubPage } from "@/components/site/SubPage";
import { bulkFormats } from "@/content/catalog";
import { fill } from "@/content/copy";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/bulk-olive-oil/formats";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

export default async function BulkFormatsPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const f = t.bulk.formats;
  const a = t.bulk.analysis;
  const quote = (product: string, format?: string) => contactHref(href, { interest: "bulk", format, topic: fill(copy.contactTopics.quote, { product }) });

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      eyebrow={copy.bulkFormats.eyebrow}
      title={f.title}
      lead={f.lead}
      cta={{ title: t.bulk.cta.title, text: t.bulk.cta.text, primary: { href: quote(f.title), label: t.common.requestQuote }, secondary: { href: href("/bulk-olive-oil/calculator"), label: copy.routes.bulkCalculator.name } }}
    >
      <Section id="by-volume" eyebrow={a.eyebrow} title={a.guideTitle} lead={a.lead}>
        <Table
          caption={a.guideTitle}
          head={[copy.quote.quantity, a.tableFormat, f.labels.best]}
          rows={a.guide.map((g) => [<span key="v" className="s-num" dir="ltr">{g.volume}</span>, g.format, g.why])}
        />
      </Section>

      <Section id="formats" tone="cream" title={f.title}>
        <div className="s-format-list">
          {bulkFormats.map((format, i) => {
            const item = f.items[i]!;
            return (
              <article key={format.id} id={format.id} className="s-format">
                <div className="s-photo">
                  <Image src={format.photo} alt={item.alt} sizes="(max-width: 900px) 100vw, 40vw" placeholder="blur" />
                </div>
                <div>
                  <h3 className="s-h3">{item.name}</h3>
                  <p className="s-prose">{item.text}</p>
                  <dl className="s-specs">
                    <div><dt>{f.labels.capacity}</dt><dd dir="auto">{item.capacity}</dd></div>
                    <div><dt>{f.labels.pallet}</dt><dd>{item.pallet}</dd></div>
                    <div><dt>{f.labels.container}</dt><dd>{item.container}</dd></div>
                    <div><dt>{f.labels.best}</dt><dd>{item.best}</dd></div>
                  </dl>
                  <Button href={quote(item.name, format.enquiry)} label={f.ask} variant="ghost" />
                </div>
              </article>
            );
          })}
        </div>
      </Section>
    </SubPage>
  );
}
