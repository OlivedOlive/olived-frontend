import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import certEuOrganic from "@/assets/images/cert-eu-organic.jpg";
import certUsdaOrganic from "@/assets/images/cert-usda-organic.jpg";
import evooConventional from "@/assets/images/evoo-conventional.jpg";
import evooOrganic from "@/assets/images/evoo-organic.png";
import { BulkPrefillProvider, PrefillLink } from "@/components/forms/BulkPrefill";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { GradeTabs } from "@/components/widgets/GradeTabs";
import { alternates, intlLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import photoBarrels from "@/assets/images/bulk/barrels.webp";
import photoVessel from "@/assets/images/bulk/bulk-vessel.webp";
import photoCarton from "@/assets/images/bulk/carton-totes.webp";
import photoFlexitank from "@/assets/images/bulk/flexitank.webp";
import photoIbc from "@/assets/images/bulk/ibc-tote.webp";
import photoTanker from "@/assets/images/bulk/road-tanker.webp";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getDictionary();
  return {
    title: { absolute: t.meta.bulk.title },
    description: t.meta.bulk.description,
    alternates: alternates(locale, "/bulk-olive-oil"),
  };
}

// In the catalogue's order. `value` is the English option the bulk form sends to the backend; the text
// comes from the dictionary. Litres per load come from the catalogue: 21 totes of 999–1,041 L or
// 120 barrels of 208–220 L per 40′ container, a 22,000–25,000 L flexitank, a 30,000 L road tanker.
const formats: { value: string; photo: StaticImageData; litres: [number, number] | null }[] = [
  { value: "Carton Totes", photo: photoCarton, litres: [21 * 999, 21 * 1041] },
  { value: "Food-Grade Drums", photo: photoBarrels, litres: [120 * 208, 120 * 220] },
  { value: "IBC 1000L", photo: photoIbc, litres: [21 * 999, 21 * 1041] },
  { value: "Flexitank", photo: photoFlexitank, litres: [22000, 25000] },
  { value: "Road Tanker", photo: photoTanker, litres: [30000, 30000] },
  { value: "Bulk Shipment", photo: photoVessel, litres: null },
];
/** 500 t of olive oil at 0.916 kg/L, rounded to the thousand. */
const VESSEL_LITRES = Math.round(500_000 / 0.916 / 1000) * 1000;
const CHART_MAX = 32000;

export default async function BulkOliveOilPage() {
  const { t, locale } = await getDictionary();
  const b = t.bulk;
  const n = (value: number) => value.toLocaleString(locale === "ar" ? "en-US" : intlLocale[locale]);
  const litres = ([low, high]: [number, number]) => (low === high ? `≈ ${n(low)} L` : `${n(low)}–${n(high)} L`);
  const tanker = formats.find((f) => f.value === "Road Tanker")!.litres![1];
  const chartNote = b.analysis.chartNote.replace("{vessel}", n(VESSEL_LITRES)).replace("{times}", String(Math.round(VESSEL_LITRES / tanker)));

  // NOTE: the organic claims and EU/USDA logos below need a certificate number,
  // certifying body and validity date before publication. Kept as on the current site pending that proof.
  const gradeTabs = [
    {
      id: "conventional",
      label: b.conventional.tab,
      content: (
        <>
          <div>
            <h3>{b.conventional.title}</h3>
            <p className="mt-3.5 leading-[1.8] text-mid">{b.conventional.text}</p>
            <div className="mt-7">
              <span className="oil-apps-label">{b.conventional.appsLabel}</span>
              <p className="oil-apps-value">{b.conventional.apps}</p>
            </div>
            <div className="mt-7">
              <PrefillLink
                className="btn btn-primary"
                prefill={{ oilCategory: "Extra Virgin Olive Oil", organicPreference: "Conventional" }}
              >
                {b.requestOil}
              </PrefillLink>
            </div>
            <p className="oil-footnote">{b.conventional.footnote}</p>
          </div>
          <div className="oil-panel-media">
            <Image src={evooConventional} alt={b.conventional.imageAlt} sizes="(max-width: 768px) 100vw, 50vw" loading="eager" />
          </div>
        </>
      ),
    },
    {
      id: "organic",
      label: b.organic.tab,
      content: (
        <>
          <div>
            <h3>{b.organic.title}</h3>
            <p className="mt-3.5 leading-[1.8] text-mid">{b.organic.text}</p>
            <div className="mt-7">
              <span className="oil-apps-label">{b.organic.certsLabel}</span>
              <div className="oil-certs">
                <Image className="oil-cert" src={certEuOrganic} alt="EU Organic" title="EU Organic" />
                <Image className="oil-cert oil-cert-round" src={certUsdaOrganic} alt="USDA Organic" title="USDA Organic" />
              </div>
            </div>
            <div className="mt-7">
              <PrefillLink
                className="btn btn-primary"
                prefill={{ oilCategory: "Extra Virgin Olive Oil", organicPreference: "Organic" }}
              >
                {b.requestOil}
              </PrefillLink>
            </div>
            <p className="oil-footnote">{b.organic.footnote}</p>
          </div>
          <div className="oil-panel-media">
            <Image src={evooOrganic} alt={b.organic.imageAlt} sizes="(max-width: 768px) 100vw, 50vw" />
          </div>
        </>
      ),
    },
  ];

  return (
    <BulkPrefillProvider>
      <section className="section pt-[clamp(130px,16vh,190px)]" id="find-oil">
        <div className="container">
          <div className="section-header centered reveal">
            <span className="eyebrow-dark">{b.hero.eyebrow}</span>
            <h1>{b.hero.title}</h1>
            <p className="lead">{b.hero.lead}</p>
          </div>
          <GradeTabs tabs={gradeTabs} label={b.tabsLabel} />
        </div>
      </section>

      <section className="section section-cream" id="formats">
        <div className="container">
          <div className="section-header centered reveal">
            <span className="eyebrow-dark">{b.formats.eyebrow}</span>
            <h2>{b.formats.title}</h2>
            <p className="lead">{b.formats.lead}</p>
          </div>
          <div className="bulk-formats mt-12">
            {formats.map((f, i) => {
              const text = b.formats.items[i]!;
              return (
                <article key={f.value} className={`bulk-format reveal${i % 3 ? ` reveal-delay-${i % 3}` : ""}`}>
                  <div className="bulk-format-photo">
                    <Image src={f.photo} alt={text.alt} sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 33vw" placeholder="blur" />
                  </div>
                  <div className="bulk-format-body">
                    <h3>{text.name}</h3>
                    <p className="bulk-format-best">{b.formats.labels.best}: <strong>{text.best}</strong></p>
                    <p>{text.text}</p>
                    <dl className="bulk-format-specs">
                      <div><dt>{b.formats.labels.capacity}</dt><dd>{text.capacity}</dd></div>
                      <div><dt>{b.formats.labels.pallet}</dt><dd>{text.pallet}</dd></div>
                      <div><dt>{b.formats.labels.container}</dt><dd>{text.container}</dd></div>
                    </dl>
                    <PrefillLink className="btn btn-outline" prefill={{ format: f.value }}>
                      {b.formats.ask}
                    </PrefillLink>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section" id="choose-format">
        <div className="container">
          <div className="section-header centered reveal">
            <span className="eyebrow-dark">{b.analysis.eyebrow}</span>
            <h2>{b.analysis.title}</h2>
            <p className="lead">{b.analysis.lead}</p>
          </div>
          <div className="bulk-analysis mt-12">
            <figure className="bulk-chart reveal">
              <figcaption>{b.analysis.chartTitle}</figcaption>
              <table className="sr-only">
                <caption>{b.analysis.tableCaption}</caption>
                <thead><tr><th>{b.analysis.tableFormat}</th><th>{b.analysis.tableLitres}</th></tr></thead>
                <tbody>
                  {formats.filter((f) => f.litres).map((f) => (
                    <tr key={f.value}><th>{b.formats.items[formats.indexOf(f)]!.name}</th><td dir="ltr">{litres(f.litres!)}</td></tr>
                  ))}
                </tbody>
              </table>
              <div className="bulk-bars" aria-hidden="true">
                {formats.filter((f) => f.litres).map((f) => {
                  const [low, high] = f.litres!;
                  const name = b.formats.items[formats.indexOf(f)]!.name;
                  return (
                    <div key={f.value} className="bulk-bar" title={`${name}: ${litres(f.litres!)}`}>
                      <span className="bulk-bar-name">{name}</span>
                      <span className="bulk-bar-track">
                        <span className="bulk-bar-fill" style={{ width: `${(low / CHART_MAX) * 100}%` }} />
                        {high > low && <span className="bulk-bar-range" style={{ insetInlineStart: `${(low / CHART_MAX) * 100}%`, width: `${((high - low) / CHART_MAX) * 100}%` }} />}
                      </span>
                      <span className="bulk-bar-value" dir="ltr">{litres(f.litres!)}</span>
                    </div>
                  );
                })}
              </div>
              <p className="bulk-chart-note">{chartNote}</p>
            </figure>

            <div className="bulk-guide reveal reveal-delay-1">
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
          <ul className="bulk-stats reveal">
            {b.analysis.stats.map((stat) => (
              <li key={stat.label}><strong>{stat.value}</strong><span>{stat.label}</span></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-sm">
        <div className="container">
          <div className="section-header centered reveal">
            <span className="eyebrow-dark">{b.process.eyebrow}</span>
            <h2>{b.process.title}</h2>
          </div>
          <div className="pl-process pl-process-4 reveal">
            {b.process.steps.map((s) => (
              <div className="pl-step" key={s.title}>
                <h4>{s.title}</h4>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-sm section-cream">
        <div className="container">
          <div className="section-header centered reveal">
            <span className="eyebrow-dark">{b.faq.eyebrow}</span>
            <h2>{b.faq.title}</h2>
          </div>
          <div className="faq-list reveal">
            {b.faq.items.map((f, i) => (
              <details className="faq-item" key={f.q} open={i === 0}>
                <summary className="faq-question">{f.q}</summary>
                <p className="faq-answer">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <div className="cta-band scroll-mt-[100px]" id="bulk-request-form">
        <div className="container">
          <div className="cta-form-layout">
            <div className="reveal">
              <h2>{b.cta.title}</h2>
              <p>{b.cta.text}</p>
            </div>
            <div className="reveal reveal-delay-2">
              <EnquiryForm source="bulk" t={t.form} />
            </div>
          </div>
        </div>
      </div>
    </BulkPrefillProvider>
  );
}
