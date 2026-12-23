import type { StaticImageData } from "next/image";
import { getSiteCopy } from "@/content/copy";
import { coverOf } from "@/content/covers";
import { localizeHref, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { linkName, routeName } from "./route-names";
import { routeAt } from "./routes";
import { navItems } from "./site";

export type MenuLink = { path: string; href: string; name: string; text: string; image: StaticImageData };
export type Menu = { overview: { href: string; name: string; label: string; text: string }; links: MenuLink[]; tools: MenuLink[] };
/** The drop-down of each menu item that has pages under it, keyed by the item's path. */
export type Menus = Record<string, Menu>;

/**
 * The menu's drop-downs: each subject's overview and the pages navItems lists for it, with their
 * one-line summary and photo from the route tree. Built on the server, where the site copy lives,
 * and handed to the header.
 */
export async function buildMenus(locale: Locale, t: Dictionary): Promise<Menus> {
  const copy = await getSiteCopy(locale);
  const names = { t, copy, locale };
  const href = (path: string) => localizeHref(locale, path);
  const menus: Menus = {};
  // Where the page's own summary is too long for the menu: who the solution is for.
  const { bulk, orzeta, label } = copy.business.solutions;
  const short: Record<string, string> = {
    "/bulk-olive-oil": bulk.who,
    "/packaged-products": orzeta.who,
    "/private-label": label.who,
    "/packaged-products/distributors": copy.quote.distributorText,
  };
  const link = (path: string): MenuLink => {
    const { name, description } = linkName(path, names);
    return { path, href: href(path), name, text: short[path] ?? description, image: coverOf(path) };
  };

  for (const item of navItems) {
    const route = routeAt(item.href);
    if (!route || item.links.length === 0) continue;
    const section = routeName(route, names);
    menus[item.href] = {
      overview: { href: href(route.path), name: section.name, label: copy.ui.overview, text: section.description },
      links: item.links.map(link),
      tools: item.tools.map(link),
    };
  }
  return menus;
}
