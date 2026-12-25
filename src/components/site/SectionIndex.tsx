import { getPageContext } from "@/lib/page-context";
import { routeName } from "@/lib/route-names";
import { childrenOf, routeAt } from "@/lib/routes";
import { listedPages } from "@/lib/site-pages";
import { tileFor } from "./tile-for";
import { Band, Tiles } from "./ui";

/**
 * "In this section": the pages under one of the main pages, as photo tiles, the first one wide.
 * It is how visitors (and crawlers) reach a section's detail pages without the menu.
 */
export async function SectionIndex({ path, n, title }: { path: string; n?: number; title?: string }) {
  const ctx = await getPageContext();
  const { copy, names } = ctx;
  const route = routeAt(path);
  const listed = await listedPages();
  const pages = childrenOf(path).filter((r) => listed(r.path));
  if (!route || pages.length === 0) return null;

  return (
    <Band id="explore" n={n} tag={routeName(route, names).name} title={title ?? copy.ui.inThisSection} tone="card">
      <Tiles
        columns={pages.length === 4 ? 4 : 3}
        numbered
        items={pages.map((r) => tileFor(r, ctx))}
      />
    </Band>
  );
}
