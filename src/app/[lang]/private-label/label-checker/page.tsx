import type { Metadata } from "next";
import { LabelChecker } from "@/components/site/LabelChecker";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { Heading, Tag } from "@/components/site/ui";
import { commonLabelFields, markets, marketSlug } from "@/content/catalog";
import { labelCountries } from "@/content/label-countries";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";
import { countryName, languageName } from "@/lib/route-names";

const PATH = "/private-label/label-checker";
const STUDIO = "/studio";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** What people also type for a country, in any language. */
const SHORT_NAMES: Record<string, string> = { US: "USA America", GB: "UK England Britain", AE: "UAE Emirates Dubai", SA: "KSA", NL: "Holland", TR: "Turkey", CZ: "Czech Republic" };

/** Buyer tool: what an olive oil label must show in the country of sale, as a checklist. */
export default async function LabelCheckerPage() {
  const ctx = await getPageContext();
  const { copy, t, href, locale } = ctx;
  const c = copy.labelChecker;
  const m = copy.market;
  const list = [...markets.map((x) => ({ ...x, page: true })), ...labelCountries.map((x) => ({ ...x, page: false }))]
    .map((market) => ({
      code: market.code,
      name: countryName(market.code, locale),
      words: `${countryName(market.code, "en")} ${market.code} ${SHORT_NAMES[market.code] ?? ""}`,
      languages: market.languages.map((x) => languageName(x, locale)).join(" · "),
      rules: market.rules,
      source: market.source,
      fields: [...commonLabelFields.map((f) => m.common[f]), ...market.extra.map((e) => m.extra[e])],
      href: market.page ? href(`/private-label/markets/${marketSlug(market.code)}`) : null,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, locale));

  return (
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: "#checker", label: c.checkTitle }} app>
      <section id="checker" className="co-section co-fit" aria-labelledby="checker-title">
        <div className="co-head">
          <div>
            <Tag n={1}>{c.eyebrow}</Tag>
            <Heading id="checker-title">{c.title}</Heading>
          </div>
        </div>
        <LabelChecker l={c} markets={list} studioHref={STUDIO} quote={{ href: href("/contact"), label: t.common.requestQuote }} sourceLabel={copy.ui.officialSource} />
      </section>

      <section id="tips" className="co-section co-fit co-tinted" aria-labelledby="tips-title">
        <div className="co-head">
          <div>
            <Tag n={2}>{c.eyebrow}</Tag>
            <Heading id="tips-title">{copy.guides.tipsTitle}</Heading>
          </div>
        </div>
        <ol className="co-checks co-tips">
          {c.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ol>
      </section>

      <NextPages ctx={ctx} n={3} pages={["/private-label/logo-preview", "/private-label/markets", "/private-label/label-design"]} />
    </ToolPage>
  );
}
