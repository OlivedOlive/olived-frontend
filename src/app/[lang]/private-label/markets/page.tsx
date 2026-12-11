import type { Metadata } from "next";
import Link from "next/link";
import { Section } from "@/components/site/blocks";
import { SubPage } from "@/components/site/SubPage";
import { markets, marketSlug, type Market } from "@/content/catalog";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";
import { countryName, languageName } from "@/lib/route-names";

const PATH = "/private-label/markets";
const STUDIO = "/studio";
const REGIONS: Market["region"][] = ["europe", "americas", "gulf", "asia", "oceania"];

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

export default async function MarketsPage() {
  const ctx = await getPageContext();
  const { t, copy, href, locale } = ctx;
  const c = copy.privateLabelMarkets;
  const collator = new Intl.Collator(locale);

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      eyebrow={c.eyebrow}
      title={c.title}
      lead={c.lead}
      actions={{ primary: { href: STUDIO, label: copy.ui.openStudio } }}
      cta={{
        title: t.privateLabel.cta.title,
        text: c.other,
        primary: { href: STUDIO, label: t.privateLabel.cta.studio },
        secondary: { href: contactHref(href, { interest: "privateLabel", topic: t.privateLabel.hero.eyebrow }), label: t.privateLabel.cta.quote },
      }}
    >
      <Section id="countries">
        <div className="s-regions">
          {REGIONS.map((region) => {
            const list = markets
              .filter((m) => m.region === region)
              .map((m) => ({ m, name: countryName(m.code, locale) }))
              .sort((a, b) => collator.compare(a.name, b.name));
            return (
              <section key={region} className="s-region" aria-labelledby={`region-${region}`}>
                <h3 id={`region-${region}`}>{c.regions[region]}</h3>
                <ul className="s-country-list">
                  {list.map(({ m, name }) => (
                    <li key={m.code}>
                      <Link href={href(`${PATH}/${marketSlug(m.code)}`)}>
                        <span>
                          {name}
                          <small>{m.languages.map((l) => languageName(l, locale)).join(" · ")}</small>
                        </span>
                        {m.draft && <span className="s-badge">{c.draft}</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
        <p className="s-callout">{c.other}</p>
      </Section>
    </SubPage>
  );
}
