import type { StaticImageData } from "next/image";
import { getSiteCopy } from "@/content/copy";
import { coverOf } from "@/content/covers";
import { menuLines, type MenuPath } from "@/content/menu-lines";
import { localizeHref, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { linkName, routeName } from "./route-names";
import { routeAt } from "./routes";
import { navItems } from "./site";
import { listedPages } from "./site-pages";

export type MenuLink = { path: string; href: string; name: string; text: string; image: StaticImageData };
export type Menu = { overview: { href: string; name: string; label: string; text: string }; links: MenuLink[]; tools: MenuLink[] };
/** The drop-down of each menu item that has pages under it, keyed by the item's path. */
export type Menus = Record<string, Menu>;

/**
 * The menu's drop-downs: each subject's overview and the pages navItems lists for it, with their
 * name and photo from the route tree and a few words (content/menu-lines.ts). Built on the server, where the site copy lives,
 * and handed to the header.
 */
export async function buildMenus(locale: Locale, t: Dictionary): Promise<Menus> {
  const copy = await getSiteCopy(locale);
  const names = { t, copy, locale };
  const href = (path: string) => localizeHref(locale, path);
  const menus: Menus = {};
  const lines = menuLines[locale];
  const listed = await listedPages();
  const link = (path: MenuPath): MenuLink => ({ path, href: href(path), name: linkName(path, names).name, text: lines[path], image: coverOf(path) });

  for (const item of navItems) {
    const route = routeAt(item.href);
    if (!route || item.href === "/contact" || !listed(item.href)) continue;
    const section = routeName(route, names);
    menus[item.href] = {
      overview: { href: href(route.path), name: section.name, label: copy.ui.overview, text: lines[item.href] },
      links: item.links.filter(listed).map(link),
      tools: item.tools.filter(listed).map(link),
    };
  }
  return menus;
}
