import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { CompanyPhoto } from "@/components/site/CompanyPhoto";
import { SubPage } from "@/components/site/SubPage";
import { Button, Heading, Tag } from "@/components/site/ui";
import bottling from "@/assets/images/company/bottling.webp";
import lotSamples from "@/assets/images/quality/lot-samples.webp";
import { coverOf } from "@/content/covers";
import type { StaticImageData } from "next/image";
import { bulkFormats, exportSlug, importNoteOf, marketByExportSlug, marketSlug, markets, type Market } from "@/content/catalog";
import containerShip from "@/assets/images/site/container-ship.webp";
import exportPort from "@/assets/images/site/export-port.webp";
import shipAtSea from "@/assets/images/quality/container-ship-sea.webp";
import packedPallets from "@/assets/images/quality/packed-pallets.webp";
import { fill } from "@/content/copy";
import { documentsIn, libraryHref } from "@/content/evidence";
import { IMPORT_GUIDE_OF } from "@/content/topic-facts";
import { alternates, localizeHref } from "@/i18n/config";
import { contactHref, getPageContext } from "@/lib/page-context";
import { countryName, exportTitle, languageName, routeName, withArticle } from "@/lib/route-names";
import { routeAt } from "@/lib/routes";
import { listedPages } from "@/lib/site-pages";
import { openGraphDefaults } from "@/lib/site";

const OFFERS = ["/bulk-olive-oil", "/packaged-products", "/private-label"] as const;

/** The photo of the import notes: a port, or a ship where the hero already shows the port. */
const importPhoto = (region: Market["region"]) => (region === "gulf" ? containerShip : exportPort);

/** The hero photo of a country page, by the way the oil gets there. */
const REGION_PHOTO: Record<Market["region"], StaticImageData> = {
  europe: shipAtSea,
  gulf: exportPort,
  americas: containerShip,
  oceania: containerShip,
  asia: packedPallets,
};

export function generateStaticParams() {
  return markets.map((m) => ({ country: exportSlug(m.code) }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/global-export/[country]">): Promise<Metadata> {
  const { country: slug } = await params;
  const market = marketByExportSlug(slug);
  if (!market) return {};
  const { locale, t, copy } = await getPageContext();
  const title = exportTitle(market.code, copy, locale);
  const description = fill(copy.leads.country.lead, { country: withArticle(market.code, countryName(market.code, locale), locale) });
  const path = `/global-export/${slug}`;
  return {
    title,
    description,
    alternates: alternates(locale, path),
    openGraph: { ...openGraphDefaults(t.meta.ogImageAlt), title, description, url: localizeHref(locale, path) },
  };
}

/** Every valid page is prerendered; an unknown country must answer a real 404. */
export const instant = false;

/**
 * "Tunisian olive oil for Germany": one page per export country, for buyers searching for their
 * own market. What OLIVED supplies, the shipping formats, the country's label rules (from the
 * Studio market templates) and the export documents.
 */
export default async function ExportCountryPage({ params }: PageProps<"/[lang]/global-export/[country]">) {
  const { country: slug } = await params;
  const market = marketByExportSlug(slug);
  if (!market) notFound();

  const ctx = await getPageContext();
  const listed = await listedPages();
  const { t, copy, href, locale, names } = ctx;
  const c = copy.leads.country;
  const name = countryName(market.code, locale);
  const country = withArticle(market.code, name, locale);
  const f = t.bulk.formats;
  const docs = copy.qualityDocuments;
  const quote = contactHref(href, { interest: "bulk", destination: name });
  const note = importNoteOf(market);
  const guide = IMPORT_GUIDE_OF[market.code];

  return (
    <SubPage
      path={`/global-export/${slug}`}
      ctx={ctx}
      scene
      eyebrow={fill(c.eyebrow, { country: name })}
      title={exportTitle(market.code, copy, locale)}
      lead={fill(c.lead, { country })}
      image={REGION_PHOTO[market.region]}
      actions={{ primary: { href: quote, label: t.common.requestQuote }, secondary: { href: href("/bulk-olive-oil/calculator"), label: copy.routes.bulkCalculator.name } }}
      cta={{
        title: c.quoteTitle,
        text: fill(c.quoteText, { country }),
        primary: { href: quote, label: t.common.requestQuote },
        secondary: { href: `${href("/global-export")}#countries`, label: c.listTitle },
      }}
    >
      <section id="offer" className="co-section co-fit" aria-labelledby="offer-title">
        <div className="co-head">
          <div>
            <Tag n={1}>{name}</Tag>
            <Heading id="offer-title">{c.offerTitle}</Heading>
          </div>
          <p className="co-lead">{c.packaged}</p>
        </div>
        <ul className="co-cards co-making co-three">
          {OFFERS.filter(listed).map((path) => {
            const r = routeName(routeAt(path)!, names);
            return (
              <li key={path}>
                <CompanyPhoto src={coverOf(path)} sizes="(max-width: 900px) 100vw, 32vw" />
                <h3>
                  <Link href={href(path)}>{r.name} <i aria-hidden="true">→</i></Link>
                </h3>
                <p className="co-text">{r.description}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section id="formats" className="co-section co-fit co-tinted" aria-labelledby="formats-title">
        <div className="co-head">
          <div>
            <Tag n={2}>{f.eyebrow}</Tag>
            <Heading id="formats-title">{c.formatsTitle}</Heading>
          </div>
          <div className="co-head-side">
            <p className="co-lead">{f.lead}</p>
            <Button href={href("/bulk-olive-oil/formats")} label={copy.routes.bulkFormats.name} variant="ghost" />
          </div>
        </div>
        <ul className="co-formats">
          {bulkFormats.map((format, i) => {
            const item = f.items[i]!;
            return (
              <li key={format.id}>
                <span className="co-format-photo">
                  <Image src={format.photo} alt={item.alt} sizes="(max-width: 600px) 90vw, (max-width: 900px) 45vw, 30vw" />
                </span>
                <h3>
                  <a href={`${href("/bulk-olive-oil/formats")}#${format.id}`}>{item.name}</a>
                </h3>
                <dl className="co-format-facts">
                  <div>
                    <dt>{f.labels.capacity}</dt>
                    <dd dir="auto">{item.capacity}</dd>
                  </div>
                  <div>
                    <dt>{f.labels.best}</dt>
                    <dd>{item.best}</dd>
                  </div>
                </dl>
              </li>
            );
          })}
        </ul>
      </section>

      <section id="label" className="co-section co-fit" aria-labelledby="label-title">
        <div className="co-commit">
          <CompanyPhoto src={bottling} sizes="(max-width: 900px) 100vw, 40vw" />
          <div>
            <Tag n={3}>{copy.market.rulesTitle}</Tag>
            <Heading id="label-title">{fill(c.labelTitle, { country: name })}</Heading>
            <dl className="co-facts co-facts-one">
              <div>
                <dt>{copy.market.languagesTitle}</dt>
                <dd>{market.languages.map((l) => languageName(l, locale)).join(" · ")}</dd>
              </div>
              <div>
                <dt>{copy.market.rulesTitle}</dt>
                <dd dir="auto">{market.rules}</dd>
              </div>
            </dl>
            {market.draft && <p className="co-text co-small-note">{copy.market.draftNote}</p>}
            <div className="ux-actions">
              <Button href={href(`/private-label/markets/${marketSlug(market.code)}`)} label={fill(c.labelLink, { country: name })} />
              {market.source && <Button href={market.source} label={copy.ui.officialSource} variant="ghost" external />}
            </div>
          </div>
        </div>
      </section>

      <section id="import" className="co-section co-fit co-tinted" aria-labelledby="import-title">
        <div className="co-commit co-commit-flip">
          <CompanyPhoto src={importPhoto(market.region)} sizes="(max-width: 900px) 100vw, 40vw" />
          <div>
            <Tag n={4}>{name}</Tag>
            <Heading id="import-title">{fill(c.importTitle, { country: name })}</Heading>
            <p className="co-lead co-lead-wide" dir="auto">{c.imports[note.key]}</p>
            <p className="co-text co-small-note">{c.checked}</p>
            {(guide || note.source) && (
              <div className="ux-actions">
                {guide && listed(guide) && <Button href={href(guide)} label={routeName(routeAt(guide)!, names).name} />}
                {note.source && <Button href={note.source} label={copy.ui.officialSource} variant="ghost" external />}
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="documents" className="co-section co-fit" aria-labelledby="documents-title">
        <div className="co-commit">
          <CompanyPhoto src={lotSamples} sizes="(max-width: 900px) 100vw, 40vw" />
          <div>
            <Tag n={5}>{docs.categories.export.name}</Tag>
            <Heading id="documents-title">{c.docsTitle}</Heading>
            <ol className="co-checks co-checks-named">
              {documentsIn("export").map((d) => (
                <li key={d.key}>
                  <span>
                    <strong>{docs.items[d.key].name}</strong> {docs.items[d.key].text}
                  </span>
                </li>
              ))}
            </ol>
            <div className="ux-actions">
              <Button href={href(libraryHref("export"))} label={c.docsLink} variant="ghost" />
            </div>
          </div>
        </div>
      </section>
    </SubPage>
  );
}
