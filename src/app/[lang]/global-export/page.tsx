import type { Metadata } from "next";
import { Cards, Section, Steps } from "@/components/site/blocks";
import { ExportFacts } from "@/components/site/ExportFacts";
import { SubPage } from "@/components/site/SubPage";
import { Button } from "@/components/site/ui";
import { bulkFormats, exportSlug, markets } from "@/content/catalog";
import { documentsIn, libraryHref } from "@/content/evidence";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";
import { countryName, routeName } from "@/lib/route-names";
import { routeAt } from "@/lib/routes";
import { listedPages } from "@/lib/site-pages";
import Link from "next/link";

/** The buyer-lead pages, shown at the end of the export page. */
const LEADS = ["/trade-fairs", "/harvest-report", "/newsletter"] as const;

/** The sea time to each port, and the countries with a full import guide of their own, under the list of countries. */
const GUIDES = ["/global-export/shipping-times", "/global-export/import-to-usa", "/global-export/import-to-china", "/global-export/import-to-brazil", "/global-export/import-to-uk", "/global-export/import-to-canada", "/global-export/import-to-japan", "/global-export/import-to-germany", "/global-export/import-to-saudi-arabia", "/global-export/import-to-france", "/global-export/import-to-italy", "/global-export/import-to-spain", "/global-export/import-to-netherlands", "/global-export/import-to-south-korea", "/global-export/import-to-uae"] as const;

const PATH = "/global-export";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Export: what OLIVED ships, how, on which terms and with which documents. */
export default async function GlobalExportPage() {
  const ctx = await getPageContext();
  const listed = await listedPages();
  const { t, copy, href, locale, names } = ctx;
  const c = copy.leads.country;
  const countries = markets
    .map((m) => ({ slug: exportSlug(m.code), name: countryName(m.code, locale) }))
    .sort((a, b) => a.name.localeCompare(b.name, locale));
  const b = copy.business;
  const f = t.bulk.formats;
  const docs = copy.qualityDocuments;
  const quote = contactHref(href, { interest: "bulk" });

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      eyebrow={copy.routes.globalExport.name}
      title={b.pages.exportTitle}
      lead={b.pages.exportLead}
      actions={{
        primary: { href: quote, label: t.common.requestQuote },
        secondary: { href: href("/bulk-olive-oil/calculator"), label: copy.routes.bulkCalculator.name },
      }}
      cta={{ title: b.quote.title, text: b.quote.text, primary: { href: quote, label: t.common.requestQuote } }}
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

      <Section id="documents" title={docs.categories.export.name} lead={docs.categories.export.text}>
        <Cards items={documentsIn("export").map((d) => ({ title: docs.items[d.key].name, text: docs.items[d.key].text, href: href(libraryHref("export")) }))} />
        <div className="ux-actions">
          <Button href={href(libraryHref("technical"))} label={docs.categories.technical.name} variant="ghost" />
        </div>
      </Section>

      <Section id="countries" tone="cream" title={c.listTitle} lead={c.listLead}>
        <ul className="ux-countries">
          {countries.map((m) => (
            <li key={m.slug}>
              <Link href={href(`/global-export/${m.slug}`)}>
                {m.name} <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="ux-actions">
          {GUIDES.filter(listed).map((path) => (
            <Button key={path} href={href(path)} label={routeName(routeAt(path)!, names).name} variant="ghost" />
          ))}
        </div>
      </Section>

      <Section id="process" title={t.bulk.process.title}>
        <Steps items={t.bulk.process.steps} />
      </Section>

      <Section id="meet" tone="cream">
        <Cards
          items={LEADS.filter(listed).map((path) => {
            const r = routeName(routeAt(path)!, names);
            return { title: r.name, text: r.description, href: href(path) };
          })}
        />
      </Section>
    </SubPage>
  );
}
