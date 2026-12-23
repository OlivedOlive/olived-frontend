import type { Metadata } from "next";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { Heading, Tag } from "@/components/site/ui";
import { TUNISIA, VARIETY_SOURCES } from "@/content/buyer-tools";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/tunisian-olive-oil";
/** Share of the olive area of the two main varieties (IOC World Olive Catalogue). */
const VARIETIES = [
  { key: "chemlali", name: "Chemlali", share: 56 },
  { key: "chetoui", name: "Chétoui", share: 12 },
] as const;

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Tunisia's olive oil in figures: groves, harvests, exports, markets, varieties and goals, with sources. */
export default async function TunisianOliveOilPage() {
  const ctx = await getPageContext();
  const { copy, locale } = ctx;
  const c = copy.tunisia;
  const n = (v: number) => new Intl.NumberFormat(locale).format(v);
  const compact = (v: number) => new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }).format(v);
  const pct = (v: number) => new Intl.NumberFormat(locale, { style: "percent" }).format(v / 100);
  const max = Math.max(...TUNISIA.years.map((y) => y.production));
  const other = 100 - TUNISIA.markets.reduce((s, m) => s + m.share, 0);
  const shares = [...TUNISIA.markets.map((m) => ({ key: m.key, share: m.share })), { key: "other" as const, share: other }];
  const sources = [TUNISIA.source, VARIETY_SOURCES[0], VARIETY_SOURCES[1]];

  return (
    <ToolPage
      ctx={ctx}
      path={PATH}
      block={c}
      anchor={{ href: "#figures", label: c.figuresTitle }}
      structuredData={[
        {
          "@type": "Dataset",
          name: c.title,
          description: c.lead,
          inLanguage: locale,
          isBasedOn: sources.map((s) => s.url),
          creator: { "@type": "Organization", name: "USDA Foreign Agricultural Service" },
        },
      ]}
    >
      <section id="figures" className="co-section co-fit" aria-labelledby="figures-title">
        <div className="co-head">
          <div>
            <Tag n={1}>{c.eyebrow}</Tag>
            <Heading id="figures-title">{c.figuresTitle}</Heading>
          </div>
        </div>
        <ul className="tn-figures">
          <li><strong dir="ltr">{compact(TUNISIA.areaHa)}</strong><span>{c.figures.area}</span></li>
          <li><strong dir="ltr">{compact(TUNISIA.trees)}</strong><span>{c.figures.trees}</span></li>
          <li><strong dir="ltr">{n(TUNISIA.mills)}</strong><span>{c.figures.mills}</span></li>
          <li><strong dir="ltr">{pct(TUNISIA.bottledShare)}</strong><span>{c.figures.bottled}</span></li>
        </ul>
      </section>

      <section id="harvests" className="co-section co-fit co-tinted" aria-labelledby="harvests-title">
        <div className="co-head">
          <div>
            <Tag n={2}>{c.eyebrow}</Tag>
            <Heading id="harvests-title">{c.harvestsTitle}</Heading>
          </div>
          <div className="co-head-side">
            <p className="co-lead">{c.harvestsLead}</p>
          </div>
        </div>
        <figure className="tn-chart">
          <ol>
            {TUNISIA.years.map((y) => (
              <li key={y.season} data-forecast={y.forecast}>
                <div className="tn-bars">
                  <span className="tn-bar" data-kind="production" style={{ height: `${(y.production / max) * 100}%` }}>
                    <b dir="ltr">{n(y.production)}</b>
                  </span>
                  <span className="tn-bar" data-kind="exports" style={{ height: `${(y.exports / max) * 100}%` }}>
                    <b dir="ltr">{n(y.exports)}</b>
                  </span>
                </div>
                <span className="tn-season" dir="ltr">{y.season}</span>
                {y.forecast && <small>{c.forecast}</small>}
              </li>
            ))}
          </ol>
          <figcaption className="tn-legend">
            <span><i data-kind="production" aria-hidden="true" /> {c.production}</span>
            <span><i data-kind="exports" aria-hidden="true" /> {c.exports}</span>
          </figcaption>
        </figure>
      </section>

      <section id="markets" className="co-section co-fit" aria-labelledby="markets-title">
        <div className="co-head">
          <div>
            <Tag n={3}>{c.eyebrow}</Tag>
            <Heading id="markets-title">{c.marketsTitle}</Heading>
          </div>
        </div>
        <div className="tn-share" role="list">
          {shares.map((s) => (
            <div key={s.key} role="listitem" data-key={s.key} style={{ flexGrow: s.share }}>
              <strong dir="ltr">{pct(s.share)}</strong>
              <span>{c.markets[s.key]}</span>
            </div>
          ))}
        </div>
      </section>

      <section id="varieties" className="co-section co-fit co-tinted" aria-labelledby="varieties-title">
        <div className="co-head">
          <div>
            <Tag n={4}>{c.eyebrow}</Tag>
            <Heading id="varieties-title">{c.varietiesTitle}</Heading>
          </div>
        </div>
        <ul className="tn-varieties">
          {VARIETIES.map((v) => (
            <li key={v.key}>
              <span className="tn-ring" style={{ "--share": v.share } as React.CSSProperties} aria-hidden="true">
                <b dir="ltr">{pct(v.share)}</b>
              </span>
              <div>
                <h3>{v.name}</h3>
                <p className="co-text">{c.varieties[v.key]}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="season" className="co-section co-fit" aria-labelledby="season-title">
        <div className="tn-columns">
          <div>
            <Tag n={5}>{c.eyebrow}</Tag>
            <Heading id="season-title">{c.seasonTitle}</Heading>
            <p className="co-text">{c.seasonText}</p>
            <h3 className="tn-sub">{c.buyersTitle}</h3>
            <ul className="co-checks">
              {c.buyers.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="tn-sub">{c.goalsTitle}</h3>
            <ol className="co-checks co-tips">
              {c.goals.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section id="sources" className="co-section co-fit co-tinted" aria-labelledby="sources-title">
        <div className="co-head">
          <div>
            <Tag n={6}>{c.eyebrow}</Tag>
            <Heading id="sources-title">{c.sourcesTitle}</Heading>
          </div>
          <div className="co-head-side">
            <p className="co-lead">{c.note}</p>
          </div>
        </div>
        <ul className="cmp-sources">
          {sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer">{s.name} <i aria-hidden="true">↗</i></a>
            </li>
          ))}
        </ul>
      </section>

      <NextPages ctx={ctx} n={7} pages={["/guides/tunisian-vs-spanish-olive-oil", "/guides/chemlali-chetoui-picual", "/maison/groves-and-mill"]} />
    </ToolPage>
  );
}
