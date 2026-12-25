import { cacheLife, cacheTag } from "next/cache";
import { covers, type PageStates } from "./closed-pages";
import { apiUrl } from "./site";

export const SITE_PAGES_TAG = "site-pages";

/**
 * Which pages are hidden or closed. Kept until the director changes one (the Studio then renews the tag);
 * read again every hour in case the change was made elsewhere. When the API does not answer, as during a
 * build, everything is shown and it is asked again a minute later; proxy.ts still guards closed pages.
 */
export async function pageStates(): Promise<PageStates> {
  "use cache";
  cacheTag(SITE_PAGES_TAG);
  try {
    const response = await fetch(`${apiUrl}/api/site-pages`, { cache: "no-store", signal: AbortSignal.timeout(3000) });
    if (!response.ok) throw new Error(`status ${response.status}`);
    const { hidden, removed } = (await response.json()) as PageStates;
    cacheLife({ stale: 300, revalidate: 3600, expire: 604_800 });
    return { hidden, removed };
  } catch {
    cacheLife({ stale: 300, revalidate: 60, expire: 3600 });
    return { hidden: [], removed: [] };
  }
}

/** Tells whether a page, or an address with a #part, may be listed: in a menu, the footer, the search, the sitemap. */
export async function listedPages(): Promise<(address: string) => boolean> {
  const { hidden, removed } = await pageStates();
  const out = [...hidden, ...removed];
  return (address) => !covers(out, address.split(/[?#]/)[0]!);
}
