import type { Metadata } from "next";
import { PackagingFinder, type FinderResult, type FinderTarget, type FinderWho } from "@/components/site/PackagingFinder";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { Heading, Tag } from "@/components/site/ui";
import { bulkFormats } from "@/content/catalog";
import { fill } from "@/content/copy";
import { coverOf } from "@/content/covers";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";
import { routeName } from "@/lib/route-names";
import { routeAt } from "@/lib/routes";
import { listedPages } from "@/lib/site-pages";

const PATH = "/solutions/packaging-finder";
const photo = (id: string) => bulkFormats.find((f) => f.id === id)!.photo;

/** Each suggestion: its photo, the enquiry it opens and the pages it points to. */
const SUGGESTIONS: Record<FinderResult, { photo: FinderTarget["photo"]; interest: "bulk" | "packaged" | "privateLabel"; pages: string[] }> = {
  flexitank: { photo: photo("flexitank"), interest: "bulk", pages: ["/bulk-olive-oil/formats", "/bulk-olive-oil/container-planner"] },
  ibc: { photo: photo("ibc"), interest: "bulk", pages: ["/bulk-olive-oil/formats", "/bulk-olive-oil/calculator"] },
  drums: { photo: photo("barrels"), interest: "bulk", pages: ["/bulk-olive-oil/formats", "/sample-box"] },
  orzeta: { photo: coverOf("/buyers/hotels"), interest: "packaged", pages: ["/packaged-products", "/packaged-products/distributors"] },
  retail: { photo: coverOf("/buyers/supermarkets"), interest: "privateLabel", pages: ["/private-label/packaging", "/private-label/logo-preview"] },
  kitchen: { photo: coverOf("/buyers/foodservice"), interest: "privateLabel", pages: ["/private-label/packaging", "/buyers/foodservice"] },
  trial: { photo: coverOf("/private-label/how-it-works"), interest: "privateLabel", pages: ["/private-label/how-it-works", "/private-label/logo-preview"] },
  cosmetics: { photo: coverOf("/buyers/cosmetics"), interest: "bulk", pages: ["/buyers/cosmetics", "/quality/laboratory"] },
};

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Buyer tool: three questions lead to the offer and packaging that fit the buyer. */
export default async function PackagingFinderPage() {
  const ctx = await getPageContext();
  const { copy, href, names } = ctx;
  const c = copy.packagingFinder;
  const who: Record<FinderWho, string> = {
    importers: copy.routes.buyersImporters.name,
    retail: copy.routes.buyersRetail.name,
    foodservice: copy.routes.buyersFoodservice.name,
    industry: copy.routes.buyersIndustry.name,
    cosmetics: copy.routes.buyersCosmetics.name,
  };
  const listed = await listedPages();
  const targets = Object.fromEntries(
    Object.entries(SUGGESTIONS).map(([key, s]) => [
      key,
      {
        photo: s.photo,
        quote: contactHref(href, { interest: s.interest, topic: fill(copy.contactTopics.quote, { product: c.results[key as FinderResult].title }) }),
        links: s.pages.filter(listed).map((p) => ({ href: href(p), name: routeName(routeAt(p)!, names).name })),
      },
    ]),
  ) as Record<FinderResult, FinderTarget>;

  return (
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: "#finder", label: c.resultTitle }} app>
      <section id="finder" className="co-section co-fit" aria-labelledby="finder-title">
        <div className="co-head">
          <div>
            <Tag n={1}>{c.eyebrow}</Tag>
            <Heading id="finder-title">{c.title}</Heading>
          </div>
        </div>
        <PackagingFinder l={c} who={who} targets={targets} />
      </section>

      <NextPages ctx={ctx} n={2} tinted pages={["/solutions", "/guides/bulk-orzeta-or-private-label", "/sample-box"]} />
    </ToolPage>
  );
}
