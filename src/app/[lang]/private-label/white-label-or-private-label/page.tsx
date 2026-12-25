import type { Metadata } from "next";
import { InfoSection } from "@/components/site/FactBlocks";
import { LabelChoice, type LabelResult } from "@/components/site/LabelChoice";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";
import { routeName } from "@/lib/route-names";
import { routeAt } from "@/lib/routes";
import { listedPages } from "@/lib/site-pages";

const PATH = "/private-label/white-label-or-private-label";
const PAGES: Record<LabelResult, string[]> = {
  white: ["/private-label/logo-preview", "/private-label/packaging", "/private-label/label-checker"],
  both: ["/private-label/logo-preview", "/private-label/how-it-works", "/private-label/packaging"],
  private: ["/private-label/how-it-works", "/private-label/label-design", "/bulk-olive-oil/purchase-specification"],
};

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Buyer tool: the two ways to sell oil under one's own brand, compared, then five questions to choose. */
export default async function LabelChoicePage() {
  const ctx = await getPageContext();
  const { copy, href, names } = ctx;
  const c = copy.labelChoice;
  const eyebrow = copy.orderPlanner.eyebrow;
  const listed = await listedPages();
  const links = Object.fromEntries(Object.entries(PAGES).map(([k, pages]) => [k, pages.filter(listed).map((p) => ({ href: href(p), name: routeName(routeAt(p)!, names).name }))])) as Record<LabelResult, { href: string; name: string }[]>;
  return (
    <ToolPage ctx={ctx} path={PATH} block={{ ...c, eyebrow }} anchor={{ href: "#questions", label: c.questionsTitle }} app>
      <InfoSection id="compare" n={1} eyebrow={eyebrow} title={c.compareTitle}>
        <div className="cmp-scroll">
          <table className="price-table fact-table">
            <thead><tr><td /><th scope="col">{c.white}</th><th scope="col">{c.private}</th></tr></thead>
            <tbody>
              {c.rows.map((r) => (
                <tr key={r.label}>
                  <th scope="row">{r.label}</th>
                  <td data-label={c.white}>{r.white}</td>
                  <td data-label={c.private}>{r.private}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </InfoSection>
      <InfoSection id="questions" n={2} eyebrow={eyebrow} title={c.questionsTitle} tinted>
        <LabelChoice l={c} reset={copy.packagingFinder.reset} see={copy.packagingFinder.see} links={links} quoteHref={contactHref(href, { interest: "privateLabel", topic: copy.routes.labelChoice.name })} />
      </InfoSection>
      <NextPages ctx={ctx} n={3} pages={["/private-label", "/guides/start-private-label", "/solutions/shop-price"]} />
    </ToolPage>
  );
}
