import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Section, Ticks } from "@/components/site/blocks";
import { SubPage } from "@/components/site/SubPage";
import { commonLabelFields, marketBySlug, markets, marketSlug } from "@/content/catalog";
import { fill } from "@/content/copy";
import { alternates, localizeHref } from "@/i18n/config";
import { contactHref, getPageContext } from "@/lib/page-context";
import { countryName, languageName } from "@/lib/route-names";
import { openGraphDefaults } from "@/lib/site";

const STUDIO = "/studio";

export function generateStaticParams() {
  return markets.map((m) => ({ market: marketSlug(m.code) }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/private-label/markets/[market]">): Promise<Metadata> {
  const { market: slug } = await params;
  const market = marketBySlug(slug);
  if (!market) return {};
  const { locale, t, copy } = await getPageContext();
  const country = countryName(market.code, locale);
  const title = fill(copy.market.title, { country });
  const description = fill(copy.market.lead, { country });
  const path = `/private-label/markets/${slug}`;
  return {
    title,
    description,
    alternates: alternates(locale, path),
    openGraph: { ...openGraphDefaults(t.meta.ogImageAlt), title, description, url: localizeHref(locale, path) },
  };
}

/**
 * Every valid page is prerendered (generateStaticParams), and an unknown one must answer a real
 * 404, so the page reads its URL before rendering rather than streaming behind Suspense.
 */
export const instant = false;

export default async function MarketPage({ params }: PageProps<"/[lang]/private-label/markets/[market]">) {
  const { market: slug } = await params;
  const market = marketBySlug(slug);
  if (!market) notFound();

  const ctx = await getPageContext();
  const { t, copy, href, locale } = ctx;
  const c = copy.market;
  const country = countryName(market.code, locale);
  const quote = contactHref(href, { interest: "privateLabel", topic: `${t.privateLabel.hero.eyebrow} · ${country}` });
  const fields = [...commonLabelFields.map((f) => c.common[f]), ...market.extra.map((e) => c.extra[e])];

  return (
    <SubPage
      path={`/private-label/markets/${slug}`}
      ctx={ctx}
      eyebrow={fill(c.eyebrow, { country })}
      title={fill(c.title, { country })}
      lead={fill(c.lead, { country })}
      actions={{ primary: { href: STUDIO, label: fill(c.start, { country }) }, secondary: { href: quote, label: copy.ui.requestQuote } }}
      cta={{
        title: t.privateLabel.cta.title,
        text: t.privateLabel.cta.text,
        primary: { href: STUDIO, label: fill(c.start, { country }) },
        secondary: { href: href("/private-label/markets"), label: c.allCountries },
      }}
    >
      <Section id="overview">
        <div className="s-columns">
          <div className="s-panel">
            <h2 className="s-h3">{c.languagesTitle}</h2>
            <ul className="s-chips">
              {market.languages.map((l) => <li key={l}>{languageName(l, locale)}</li>)}
            </ul>
          </div>
          <div className="s-panel">
            <h2 className="s-h3">{c.rulesTitle}</h2>
            <p dir="auto">{market.rules}</p>
            {market.source && (
              <p style={{ marginTop: 10 }}>
                <a href={market.source} target="_blank" rel="noopener noreferrer">
                  {copy.ui.officialSource}
                  <span className="sr-only"> ({copy.ui.newTab})</span>
                </a>
              </p>
            )}
          </div>
        </div>
        {market.draft && <p className="s-callout">{c.draftNote}</p>}
      </Section>

      <Section id="label" tone="cream" title={c.fieldsTitle} lead={fill(c.fieldsLead, { country })}>
        <Ticks items={fields} />
      </Section>

      <Section id="checks" title={c.checksTitle} lead={fill(c.checksText, { country })}>
        <Ticks items={t.privateLabel.studio.points} />
      </Section>
    </SubPage>
  );
}
