import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Cards, Facts, Section, Table } from "@/components/site/blocks";
import { SampleRequest } from "@/components/forms/SampleRequest";
import { Downloads } from "@/components/site/commercial";
import { SubPage } from "@/components/site/SubPage";
import { commercial } from "@/content/commercial";
import { bulkFormats, certifications, EVOO_LIMITS, grades } from "@/content/catalog";
import { fill } from "@/content/copy";
import { localizeHref } from "@/i18n/config";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";
import { site } from "@/lib/site";

export function generateStaticParams() {
  return grades.map((g) => ({ grade: g.slug }));
}

const gradeOf = (slug: string) => grades.find((g) => g.slug === slug);

export async function generateMetadata({ params }: PageProps<"/[lang]/bulk-olive-oil/[grade]">): Promise<Metadata> {
  const { grade } = await params;
  return gradeOf(grade) ? sectionPageMetadata(`/bulk-olive-oil/${grade}`) : {};
}

/**
 * Every valid page is prerendered (generateStaticParams), and an unknown one must answer a real
 * 404, so the page reads its URL before rendering rather than streaming behind Suspense.
 */
export const instant = false;

export default async function BulkGradePage({ params }: PageProps<"/[lang]/bulk-olive-oil/[grade]">) {
  const { grade: slug } = await params;
  const grade = gradeOf(slug);
  if (!grade) notFound();

  const ctx = await getPageContext();
  const { t, copy, href, locale } = ctx;
  const g = t.bulk[grade.key];
  const c = copy.bulkGrade;
  const limits = copy.qualityLaboratory.limits;
  const path = `/bulk-olive-oil/${grade.slug}`;
  const other = grades.find((x) => x.slug !== grade.slug)!;
  const certs = certifications.filter((x) => (grade.certifications as readonly string[]).includes(x.id));

  return (
    <SubPage
      path={path}
      ctx={ctx}
      eyebrow={c.eyebrow}
      title={g.title}
      lead={g.text}
      actions={{
        primary: { href: contactHref(href, { interest: "bulk", topic: fill(copy.contactTopics.sample, { product: g.title }) }), label: copy.ui.requestSample },
        secondary: { href: contactHref(href, { interest: "bulk", topic: fill(copy.contactTopics.quote, { product: g.title }) }), label: copy.ui.requestQuote },
      }}
      cta={{
        title: t.bulk.cta.title,
        text: t.bulk.cta.text,
        primary: { href: contactHref(href, { interest: "bulk", topic: fill(copy.contactTopics.quote, { product: g.title }) }), label: copy.ui.requestQuote },
        secondary: { href: href("/bulk-olive-oil/how-to-buy"), label: copy.routes.bulkBuying.name },
      }}
      structuredData={[
        {
          "@type": "Product",
          name: g.title,
          description: g.text,
          category: "Extra virgin olive oil, bulk",
          brand: { "@type": "Brand", name: site.name },
          manufacturer: { "@id": `${site.url}/#organization` },
          countryOfOrigin: { "@type": "Country", name: "Tunisia" },
          url: `${site.url}${localizeHref(locale, path)}`,
          additionalProperty: EVOO_LIMITS.map((l) => ({
            "@type": "PropertyValue",
            name: limits[l.key].name,
            value: `${l.limit}${l.unit ? ` ${l.unit}` : ""}`,
          })),
        },
      ]}
    >
      <Section>
        <Facts
          items={[
            { label: c.facts.origin, value: c.facts.originValue },
            { label: c.facts.varieties, value: c.facts.varietiesValue },
            { label: c.facts.extraction, value: c.facts.extractionValue },
            { label: c.facts.acidity, value: c.facts.acidityValue },
          ]}
        />
        <p className="s-note">{grade.key === "conventional" ? t.bulk.conventional.footnote : t.bulk.organic.footnote}</p>
      </Section>

      <Section id="specification" tone="cream" eyebrow={c.specTitle} title={copy.qualityLaboratory.tableTitle} lead={c.specLead}>
        <Table
          caption={copy.qualityLaboratory.tableTitle}
          head={[copy.qualityLaboratory.columns.parameter, copy.qualityLaboratory.columns.limit, copy.qualityLaboratory.columns.meaning]}
          rows={EVOO_LIMITS.map((l) => [
            limits[l.key].name,
            <span key="v" className="s-num" dir="ltr">{l.limit}{l.unit && ` ${l.unit}`}</span>,
            limits[l.key].meaning,
          ])}
          note={copy.qualityLaboratory.tableNote}
        />
      </Section>

      <Section id="sample" title={fill(copy.commercial.sampleTitle, { product: g.title })} lead={copy.commercial.sampleLead}>
        <div className="ux-sample-grid">
          <SampleRequest
            product={fill(copy.contactTopics.sample, { product: g.title })}
            interest="bulk"
            t={t.form}
            labels={{ quantity: copy.commercial.quantity, quantityPlaceholder: copy.commercial.quantityPlaceholder, submit: copy.commercial.sampleSubmit }}
          />
          <Downloads
            items={[
              {
                title: fill(copy.commercial.specSheet, { grade: g.title }),
                text: copy.commercial.specSheetText,
                href: commercial.specSheetHref(locale, grade.slug),
                meta: "PDF · A4",
                action: copy.commercial.download,
              },
              {
                title: copy.commercial.catalogue,
                text: copy.commercial.catalogueText,
                href: commercial.catalogue.href,
                meta: `PDF · ${commercial.catalogue.size}`,
                action: copy.commercial.download,
              },
            ]}
          />
        </div>
      </Section>

      <Section id="certifications" title={c.certificationsTitle}>
        <Cards
          columns={certs.length >= 3 ? 3 : 2}
          items={certs.map((x) => ({ title: x.name, text: copy.qualityCertifications.items[x.id], href: href("/quality/certifications") }))}
        />
      </Section>

      <Section id="formats" tone="cream" title={c.formatsTitle} lead={t.bulk.formats.lead}>
        <Cards
          columns={3}
          items={bulkFormats.map((f, i) => {
            const item = t.bulk.formats.items[i]!;
            return { href: href(`/bulk-olive-oil/formats#${f.id}`), title: item.name, text: `${item.capacity} · ${item.best}`, image: f.photo, imageAlt: item.alt };
          })}
        />
      </Section>

      <Section id="also" tone="cream" title={c.otherGrade}>
        <Cards columns={2} items={[{ href: href(`/bulk-olive-oil/${other.slug}`), kicker: t.bulk[other.key].tab, title: t.bulk[other.key].title, text: t.bulk[other.key].text }]} />
      </Section>
    </SubPage>
  );
}
