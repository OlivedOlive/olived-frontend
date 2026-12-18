import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import certEuOrganic from "@/assets/images/cert-eu-organic.jpg";
import certUsdaOrganic from "@/assets/images/cert-usda-organic.jpg";
import evooConventional from "@/assets/images/evoo-conventional.jpg";
import oilSpout from "@/assets/images/company/oil-spout.webp";
import { PrefillLink } from "@/components/forms/QuotePrefill";
import { QuoteSection } from "@/components/forms/QuoteSection";
import { Faq } from "@/components/site/blocks";
import { CompanyPhoto } from "@/components/site/CompanyPhoto";
import { Button, Heading, Tag, UxPage } from "@/components/site/ui";
import { bulkFormats, grades } from "@/content/catalog";
import { coverOf } from "@/content/covers";
import { alternates, intlLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { rich } from "@/i18n/rich";
import { contactHref, getPageContext } from "@/lib/page-context";
import { linkName } from "@/lib/route-names";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getDictionary();
  return {
    title: { absolute: t.meta.bulk.title },
    description: t.meta.bulk.description,
    alternates: alternates(locale, "/bulk-olive-oil"),
  };
}

// In the catalogue's order (content/catalog.ts bulkFormats, the dictionary's formats.items).
// Litres per load: 21 totes of 999–1,041 L or 120 barrels of 208–220 L per 40′ container,
// a 22,000–25,000 L flexitank, a 30,000 L road tanker.
const formats: { litres: [number, number] | null }[] = [
  { litres: [21 * 999, 21 * 1041] },
  { litres: [120 * 208, 120 * 220] },
  { litres: [21 * 999, 21 * 1041] },
  { litres: [22000, 25000] },
  { litres: [30000, 30000] },
  { litres: null },
];
/** 500 t of olive oil at 0.916 kg/L, rounded to the thousand. */
const VESSEL_LITRES = Math.round(500_000 / 0.916 / 1000) * 1000;
const CHART_MAX = 32000;

/** The section's pages, at the foot of the opening photo, as in the menu. */
const PAGES = ["/bulk-olive-oil/formats", "/bulk-olive-oil/how-to-buy", "/bulk-olive-oil/calculator"];

/**
 * Bulk Olive Oil, in the company and quality style: an opening photo with the section's pages, the
 * two grades, the six shipment formats with their photos, the volume guide, the buying process,
 * the questions and the bulk enquiry form.
 */
export default async function BulkOliveOilPage() {
  const ctx = await getPageContext();
  const { t, locale, copy, href, names } = ctx;
  const b = t.bulk;
  const n = (value: number) => value.toLocaleString(locale === "ar" ? "en-US" : intlLocale[locale]);
  const litres = ([low, high]: [number, number]) => (low === high ? `≈ ${n(low)} L` : `${n(low)}–${n(high)} L`);
  const chartNote = b.analysis.chartNote.replace("{vessel}", n(VESSEL_LITRES)).replace("{times}", String(Math.round(VESSEL_LITRES / 30000)));
  const gradePath = (key: string) => `/bulk-olive-oil/${grades.find((g) => g.key === key)!.slug}`;

  // NOTE: the organic claims and EU/USDA logos below need a certificate number,
  // certifying body and validity date before publication. Kept as on the current site pending that proof.
  const gradeRows = [
    {
      key: "conventional",
      d: b.conventional,
      image: evooConventional,
      prefill: { organicPreference: "Conventional" },
      meta: (
        <dl className="ux-meta">
          <div>
            <dt>{b.conventional.appsLabel}</dt>
            <dd>{b.conventional.apps}</dd>
          </div>
          <div>
            <dt>{copy.bulkGrade.facts.acidity}</dt>
            <dd>{copy.bulkGrade.facts.acidityValue}</dd>
          </div>
        </dl>
      ),
    },
    {
      key: "organic",
      d: b.organic,
      image: oilSpout,
      prefill: { organicPreference: "Organic" },
      meta: (
        <div>
          <span className="ux-kicker">{b.organic.certsLabel}</span>
          <div className="ux-logos" style={{ marginTop: 0 }}>
            <span>
              <Image src={certEuOrganic} alt="EU Organic" />
            </span>
            <span>
              <Image src={certUsdaOrganic} alt="USDA Organic" />
            </span>
          </div>
        </div>
      ),
    },
  ] as const;

  return (
    <UxPage className="ux-company">
      <header className="ux-hero ux-hero-home">
        <div className="co-hero co-hero-bulk">
          <Image src={coverOf("/bulk-olive-oil")} alt="" fill preload fetchPriority="high" sizes="100vw" placeholder="blur" />
          <div className="co-hero-words">
            <div>
              <h1 className="ux-eyebrow">{t.common.nav.bulk}</h1>
              <p className="co-vision">{rich(copy.bulkPage.vision)}</p>
              <p className="co-answer">{copy.bulkPage.intro}</p>
            </div>
            <div className="co-hero-foot">
              <p className="co-commitment">{b.hero.lead}</p>
              <div className="ux-actions">
                <Button href="#quote" label={b.cta.title} variant="light" />
                <Button href={contactHref(href, { interest: "sample" })} label={t.common.categories.sample} variant="ghost-light" />
              </div>
            </div>
          </div>
          <ul className="co-offers co-offers-numbered">
            {PAGES.map((path, i) => (
              <li key={path}>
                <Link href={href(path)}>
                  <span>
                    <small aria-hidden="true">{String(i + 1).padStart(2, "0")}</small>
                    {linkName(path, names).name}
                  </span>
                  <i aria-hidden="true">→</i>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </header>

      {/* 01 — the two grades */}
      <section id="find-oil" className="co-section co-fit" aria-labelledby="grades-title">
        <div className="co-head">
          <div>
            <Tag n={1}>{b.tabsLabel}</Tag>
            <Heading id="grades-title">{b.hero.title}</Heading>
          </div>
          <p className="co-lead">{copy.bulkGrade.specLead}</p>
        </div>
        <ul className="co-oils">
          {gradeRows.map((row) => (
            <li key={row.key}>
              <CompanyPhoto src={row.image} sizes="(max-width: 900px) 100vw, 48vw" />
              <span className="co-oil-kicker">{row.d.tab}</span>
              <h3>{row.d.title}</h3>
              <p className="co-text">{row.d.text}</p>
              {row.meta}
              <div className="ux-actions">
                <PrefillLink className="ux-button ux-button-primary" prefill={row.prefill}>
                  <span>{b.requestOil}</span>
                  <i aria-hidden="true">→</i>
                </PrefillLink>
                <Button href={href(gradePath(row.key))} label={copy.bulkGrade.specTitle} variant="ghost" />
              </div>
              <p className="co-note">{row.d.footnote}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* 02 — six shipment formats, each with its photo */}
      <section id="formats" className="co-section co-fit co-tinted" aria-labelledby="formats-title">
        <div className="co-head">
          <div>
            <Tag n={2}>{b.formats.eyebrow}</Tag>
            <Heading id="formats-title">{b.formats.title}</Heading>
          </div>
          <div className="co-head-side">
            <p className="co-lead">{b.formats.lead}</p>
            <Button href={href("/bulk-olive-oil/formats")} label={copy.routes.bulkFormats.name} variant="ghost" />
          </div>
        </div>
        <ul className="co-formats">
          {bulkFormats.map((f, i) => {
            const item = b.formats.items[i]!;
            return (
              <li key={f.id}>
                <span className="co-format-photo">
                  <Image src={f.photo} alt={item.alt} sizes="(max-width: 600px) 90vw, (max-width: 900px) 45vw, 30vw" />
                </span>
                <h3>
                  <a href={`${href("/bulk-olive-oil/formats")}#${f.id}`}>{item.name}</a>
                </h3>
                <dl className="co-format-facts">
                  <div>
                    <dt>{b.formats.labels.capacity}</dt>
                    <dd dir="auto">{item.capacity}</dd>
                  </div>
                  <div>
                    <dt>{b.formats.labels.container}</dt>
                    <dd>{item.container}</dd>
                  </div>
                  <div>
                    <dt>{b.formats.labels.best}</dt>
                    <dd>{item.best}</dd>
                  </div>
                </dl>
                <PrefillLink className="co-ask" prefill={{ format: f.enquiry }}>
                  <span>{t.common.requestQuote}</span> <i aria-hidden="true">→</i>
                </PrefillLink>
              </li>
            );
          })}
        </ul>
        <p className="co-note">{copy.business.quality.capacityNote}</p>
      </section>

      {/* 03 — which format for which volume */}
      <section id="choose-format" className="co-section co-fit" aria-labelledby="choose-title">
        <div className="co-head">
          <div>
            <Tag n={3}>{b.analysis.eyebrow}</Tag>
            <Heading id="choose-title">{b.analysis.title}</Heading>
          </div>
          <p className="co-lead">{b.analysis.lead}</p>
        </div>
        <div className="bulk-analysis">
          <figure className="bulk-chart">
            <figcaption>{b.analysis.chartTitle}</figcaption>
            {/* A table cannot be shrunk to a pixel: the wrapper hides it, for screen readers only. */}
            <div className="sr-only">
              <table>
                <caption>{b.analysis.tableCaption}</caption>
                <thead>
                  <tr>
                    <th>{b.analysis.tableFormat}</th>
                    <th>{b.analysis.tableLitres}</th>
                  </tr>
                </thead>
                <tbody>
                  {formats.map((f, i) =>
                    f.litres ? (
                      <tr key={i}>
                        <th>{b.formats.items[i]!.name}</th>
                        <td dir="ltr">{litres(f.litres)}</td>
                      </tr>
                    ) : null,
                  )}
                </tbody>
              </table>
            </div>
            <div className="bulk-bars" aria-hidden="true">
              {formats.map((f, i) => {
                if (!f.litres) return null;
                const [low, high] = f.litres;
                const name = b.formats.items[i]!.name;
                return (
                  <div key={i} className="bulk-bar" title={`${name}: ${litres(f.litres)}`}>
                    <span className="bulk-bar-name">{name}</span>
                    <span className="bulk-bar-track">
                      <span className="bulk-bar-fill" style={{ width: `${(low / CHART_MAX) * 100}%` }} />
                      {high > low && (
                        <span
                          className="bulk-bar-range"
                          style={{ insetInlineStart: `${(low / CHART_MAX) * 100}%`, width: `${((high - low) / CHART_MAX) * 100}%` }}
                        />
                      )}
                    </span>
                    <span className="bulk-bar-value" dir="ltr">
                      {litres(f.litres)}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="bulk-chart-note">{chartNote}</p>
          </figure>

          <div className="bulk-guide">
            <h3>{b.analysis.guideTitle}</h3>
            <ol>
              {b.analysis.guide.map((row) => (
                <li key={row.volume}>
                  <span className="bulk-guide-volume">{row.volume}</span>
                  <span className="bulk-guide-format">{row.format}</span>
                  <span className="bulk-guide-why">{row.why}</span>
                </li>
              ))}
            </ol>
            <div className="ux-actions">
              <Button href={href("/bulk-olive-oil/calculator")} label={copy.routes.bulkCalculator.name} variant="ghost" />
            </div>
          </div>
        </div>
      </section>

      {/* 04 — how buying works */}
      <section id="process" className="co-section co-fit co-tinted" aria-labelledby="process-title">
        <div className="co-head">
          <div>
            <Tag n={4}>{b.process.eyebrow}</Tag>
            <Heading id="process-title">{b.process.title}</Heading>
          </div>
          <div className="co-head-side">
            <Button href={href("/bulk-olive-oil/how-to-buy")} label={copy.routes.bulkBuying.name} variant="ghost" />
          </div>
        </div>
        <ol className="co-flow">
          {b.process.steps.map((step, i) => (
            <li key={step.title}>
              <span className="co-flow-n">{String(i + 1).padStart(2, "0")}</span>
              <h3>{step.title}</h3>
              <p className="co-text">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 05 — questions */}
      <section id="faq" className="co-section co-fit" aria-labelledby="faq-title">
        <div className="co-head">
          <div>
            <Tag n={5}>{b.faq.eyebrow}</Tag>
            <Heading id="faq-title">{b.faq.title}</Heading>
          </div>
        </div>
        <Faq items={b.faq.items} layout="grid" />
      </section>

      <QuoteSection source="bulk" type="bulk" only="bulk" id="quote" n={6} title={b.cta.title} text={b.cta.text} />
    </UxPage>
  );
}
