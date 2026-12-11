import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import certEuOrganic from "@/assets/images/cert-eu-organic.jpg";
import certUsdaOrganic from "@/assets/images/cert-usda-organic.jpg";
import evooConventional from "@/assets/images/evoo-conventional.jpg";
import evooOrganic from "@/assets/images/evoo-organic.png";
import groves from "@/assets/images/groves-harvest.jpg";
import photoBarrels from "@/assets/images/bulk/barrels.webp";
import photoVessel from "@/assets/images/bulk/bulk-vessel.webp";
import photoCarton from "@/assets/images/bulk/carton-totes.webp";
import photoFlexitank from "@/assets/images/bulk/flexitank.webp";
import photoIbc from "@/assets/images/bulk/ibc-tote.webp";
import photoTanker from "@/assets/images/bulk/road-tanker.webp";
import { BulkPrefillProvider, PrefillLink } from "@/components/forms/BulkPrefill";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { Faq, Steps } from "@/components/site/blocks";
import { SectionIndex } from "@/components/site/SectionIndex";
import { Band, Button, Closing, Hero, Tiles, UxPage } from "@/components/site/ui";
import { bulkFormats, grades } from "@/content/catalog";
import { coverOf } from "@/content/covers";
import { alternates, intlLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getPageContext } from "@/lib/page-context";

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
const formats: { photo: StaticImageData; litres: [number, number] | null }[] = [
  { photo: photoCarton, litres: [21 * 999, 21 * 1041] },
  { photo: photoBarrels, litres: [120 * 208, 120 * 220] },
  { photo: photoIbc, litres: [21 * 999, 21 * 1041] },
  { photo: photoFlexitank, litres: [22000, 25000] },
  { photo: photoTanker, litres: [30000, 30000] },
  { photo: photoVessel, litres: null },
];
/** 500 t of olive oil at 0.916 kg/L, rounded to the thousand. */
const VESSEL_LITRES = Math.round(500_000 / 0.916 / 1000) * 1000;
const CHART_MAX = 32000;

/**
 * Bulk Oil: the B2B service page. Grades, then shipment formats, the volume guide, the buying
 * process and questions, the section's detail pages, and the bulk enquiry form.
 */
export default async function BulkOliveOilPage() {
  const ctx = await getPageContext();
  const { t, locale, copy, href } = ctx;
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
      prefill: { oilCategory: "Extra Virgin Olive Oil", organicPreference: "Conventional" },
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
      image: evooOrganic,
      prefill: { oilCategory: "Extra Virgin Olive Oil", organicPreference: "Organic" },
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
    <BulkPrefillProvider>
      <UxPage>
        <Hero
          size="main"
          image={coverOf("/bulk-olive-oil")}
          tag={b.hero.eyebrow}
          title={b.hero.title}
          lead={b.hero.lead}
          actions={[
            { href: "#bulk-request-form", label: b.cta.title },
            { href: href("/bulk-olive-oil/formats"), label: copy.routes.bulkFormats.name },
          ]}
          stats={b.analysis.stats}
        />

        {/* 01 — the two grades */}
        <Band id="find-oil" n={1} tag={b.hero.eyebrow} title={b.tabsLabel}>
          {gradeRows.map((row, i) => (
            <div key={row.key} className={i % 2 ? "ux-feature ux-feature-reverse" : "ux-feature"} data-rv>
              <div className="ux-feature-media">
                <Image src={row.image} alt={row.d.imageAlt} fill sizes="(max-width: 900px) 100vw, 50vw" placeholder="blur" />
              </div>
              <div className="ux-feature-copy">
                <div>
                  <span className="ux-kicker">{row.d.tab}</span>
                  <h3>{row.d.title}</h3>
                  <p>{row.d.text}</p>
                </div>
                {row.meta}
                <div>
                  <div className="ux-actions">
                    <PrefillLink className="ux-button ux-button-primary" prefill={row.prefill}>
                      <span>{b.requestOil}</span>
                      <i aria-hidden="true">→</i>
                    </PrefillLink>
                    <Button href={href(gradePath(row.key))} label={copy.bulkGrade.specTitle} variant="ghost" />
                  </div>
                  <p className="s-note" style={{ marginTop: 14 }}>
                    {row.d.footnote}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </Band>

        {/* 02 — six shipment formats */}
        <Band
          id="formats"
          n={2}
          tone="dark"
          tag={b.formats.eyebrow}
          title={b.formats.title}
          lead={b.formats.lead}
          side={
            <div className="ux-actions">
              <Button href={href("/bulk-olive-oil/formats")} label={copy.routes.bulkFormats.name} variant="ghost-light" />
              <Button href={href("/bulk-olive-oil/calculator")} label={copy.routes.bulkCalculator.name} variant="ghost-light" />
            </div>
          }
        >
          <Tiles
            columns={3}
            items={formats.map((f, i) => {
              const item = b.formats.items[i]!;
              return {
                href: `${href("/bulk-olive-oil/formats")}#${bulkFormats[i]!.id}`,
                title: item.name,
                kicker: item.capacity,
                text: `${b.formats.labels.best}: ${item.best}`,
                image: f.photo,
                imageAlt: item.alt,
              };
            })}
          />
        </Band>

        {/* 03 — which format for which volume */}
        <Band id="choose-format" n={3} tag={b.analysis.eyebrow} title={b.analysis.title} lead={b.analysis.lead}>
          <div className="bulk-analysis" data-rv>
            <figure className="bulk-chart">
              <figcaption>{b.analysis.chartTitle}</figcaption>
              <table className="sr-only">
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
            </div>
          </div>
        </Band>

        {/* 04 — how buying works */}
        <Band
          id="process"
          n={4}
          tone="card"
          tag={b.process.eyebrow}
          title={b.process.title}
          side={<Button href={href("/bulk-olive-oil/how-to-buy")} label={copy.routes.bulkBuying.name} variant="ghost" />}
        >
          <div data-rv>
            <Steps items={b.process.steps} />
          </div>
        </Band>

        {/* 05 — questions */}
        <Band id="faq" n={5} tag={b.faq.eyebrow} title={b.faq.title}>
          <Faq items={b.faq.items} />
        </Band>

        <SectionIndex path="/bulk-olive-oil" n={6} />

        <Closing id="bulk-request-form" image={groves} title={b.cta.title} text={b.cta.text}>
          <EnquiryForm source="bulk" t={t.form} />
        </Closing>
      </UxPage>
    </BulkPrefillProvider>
  );
}
