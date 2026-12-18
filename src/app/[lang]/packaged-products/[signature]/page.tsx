import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Cards, Facts, Section, Table } from "@/components/site/blocks";
import { SampleRequest } from "@/components/forms/SampleRequest";
import { Downloads } from "@/components/site/commercial";
import { OrzetaData } from "@/components/site/OrzetaData";
import { SubPage } from "@/components/site/SubPage";
import { formatSize, packaging, signatures } from "@/content/catalog";
import { fill } from "@/content/copy";
import { localizeHref } from "@/i18n/config";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";
import { orzetaSite, site } from "@/lib/site";

export function generateStaticParams() {
  return signatures.map((s) => ({ signature: s.slug }));
}

const signatureOf = (slug: string) => signatures.find((s) => s.slug === slug);

export async function generateMetadata({ params }: PageProps<"/[lang]/packaged-products/[signature]">): Promise<Metadata> {
  const { signature } = await params;
  return signatureOf(signature) ? sectionPageMetadata(`/packaged-products/${signature}`) : {};
}

/**
 * Every valid page is prerendered (generateStaticParams), and an unknown one must answer a real
 * 404, so the page reads its URL before rendering rather than streaming behind Suspense.
 */
export const instant = false;

export default async function SignaturePage({ params }: PageProps<"/[lang]/packaged-products/[signature]">) {
  const { signature: slug } = await params;
  const signature = signatureOf(slug);
  if (!signature) notFound();

  const ctx = await getPageContext();
  const { t, copy, href, locale } = ctx;
  const index = signatures.indexOf(signature);
  const row = t.home.landing.range.rows[index]!;
  const col = t.packaged.collection[signature.key];
  const c = copy.signature;
  const path = `/packaged-products/${signature.slug}`;
  const quote = contactHref(href, { interest: "packaged", product: signature.enquiry });
  const cards = t.packaged.formats.cards;
  const sizes = (list: readonly number[]) => list.map(formatSize).join(" · ");

  return (
    <SubPage
      path={path}
      ctx={ctx}
      eyebrow={`${c.eyebrow} · ${row.role}`}
      title={col.title}
      lead={row.text}
      stage={`ld-stage-${signature.key}`}
      visual={
        <div className="ux-bottle">
          <Image src={signature.image} alt={col.imageAlt} sizes="(max-width: 900px) 60vw, 30vw" loading="eager" fetchPriority="high" />
        </div>
      }
      actions={{
        primary: { href: quote, label: t.packaged.cta.primary },
        secondary: { href: `${href("/packaged-products")}#bottles-3d`, label: c.seeIn3d },
      }}
      cta={{
        title: t.packaged.cta.title,
        text: t.packaged.cta.text,
        primary: { href: quote, label: t.packaged.cta.primary },
        secondary: { href: href("/packaged-products/distributors"), label: t.packaged.cta.secondary },
      }}
      structuredData={[
        {
          "@type": "Product",
          name: col.title,
          description: row.text,
          category: "Extra virgin olive oil",
          brand: { "@type": "Brand", name: "ORZETA", url: orzetaSite.href },
          manufacturer: { "@id": `${site.url}/#organization` },
          countryOfOrigin: { "@type": "Country", name: "Tunisia" },
          url: `${site.url}${localizeHref(locale, path)}`,
          image: `${site.url}${signature.image.src}`,
        },
      ]}
    >
      <Section>
        <Facts
          items={[
            { label: t.home.landing.range.useLabel, value: row.use },
            { label: t.packaged.hero.meta[1]!.label, value: t.packaged.hero.meta[1]!.value },
            { label: t.packaged.hero.meta[2]!.label, value: t.packaged.hero.meta[2]!.value },
          ]}
        />
      </Section>

      <Section id="use" tone="cream" eyebrow={col.kicker} title={c.usesTitle} lead={col.text}>
        <ul className="s-chips">
          {[...col.chips, row.detail].map((chip) => <li key={chip}>{chip}</li>)}
        </ul>
        <p className="s-callout">{col.note} · {c.supply}</p>
      </Section>

      <Section id="formats" title={c.formatsTitle} lead={t.packaged.formats.lead}>
        <Table
          caption={c.formatsTitle}
          head={[t.packaged.hero.meta[1]!.label, copy.privateLabelPackaging.sizesLabel, c.casesLabel]}
          rows={packaging.flatMap((p, i) =>
            p.shapes.map((shape) => [
              p.id === "glass" ? `${cards[i]!.kicker} · ${shape.name}` : cards[i]!.title,
              <span key="s" className="s-num" dir="ltr">{sizes(shape.sizes)}</span>,
              <span key="c" dir="ltr">{p.cases}</span>,
            ]),
          )}
        />
      </Section>

      <Section id="commercial" tone="cream" title={t.packaged.data.title}>
        <OrzetaData packs={false} />
      </Section>

      <Section id="sample" title={fill(copy.commercial.sampleTitle, { product: col.title })} lead={copy.commercial.sampleLead}>
        <div className="ux-sample-grid">
          <SampleRequest
            product={signature.enquiry}
            response={t.common.response}
            t={t.form}
            labels={{ quantity: copy.quote.futureVolume, quantityPlaceholder: copy.commercial.quantityPlaceholder, submit: copy.commercial.sampleSubmit }}
          />
          <Downloads
            items={[
              {
                title: copy.qualityDocuments.items.specSheet.name,
                text: copy.qualityDocuments.items.specSheet.text,
                href: contactHref(href, { interest: "general", topic: `${copy.qualityDocuments.items.specSheet.name}: ${col.title}` }),
                action: copy.commercial.request,
              },
            ]}
          />
        </div>
      </Section>

      <Section id="others" tone="cream" title={c.otherSignatures}>
        <Cards
          columns={2}
          items={signatures
            .filter((s) => s.slug !== signature.slug)
            .map((s) => {
              const other = t.packaged.collection[s.key];
              return { href: href(`/packaged-products/${s.slug}`), kicker: other.kicker, title: other.title, text: other.text };
            })}
        />
      </Section>
    </SubPage>
  );
}
