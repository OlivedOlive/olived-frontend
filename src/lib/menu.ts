import type { StaticImageData } from "next/image";
import { signatures } from "@/content/catalog";
import { getSiteCopy } from "@/content/copy";
import { coverOf } from "@/content/covers";
import { localizeHref, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { routeName } from "./route-names";
import { childrenOf, routeAt } from "./routes";
import { navItems } from "./site";

export type MenuLink = { href: string; name: string; text: string; image: StaticImageData; bottle?: boolean };
export type Menu = { overview: { href: string; name: string; label: string; text: string }; links: MenuLink[] };
/** The drop-down of each menu item that has pages under it, keyed by the item's path. */
export type Menus = Record<string, Menu>;

/**
 * The menu's drop-downs, from the route tree: each section's overview and its pages, with their
 * one-line summary and photo (an ORZETA Signature shows its bottle). Built on the server, where
 * the site copy lives, and handed to the header. The menu items themselves stay navItems.
 */
export async function buildMenus(locale: Locale, t: Dictionary): Promise<Menus> {
  const copy = await getSiteCopy(locale);
  const names = { t, copy, locale };
  const href = (path: string) => localizeHref(locale, path);
  const menus: Menus = {};

  for (const item of navItems) {
    const route = routeAt(item.href);
    const pages = childrenOf(item.href);
    // Home is the root of the tree, not a section: its "pages" are the menu itself.
    if (!route || item.href === "/" || pages.length === 0) continue;
    const section = routeName(route, names);
    menus[item.href] = {
      overview: { href: href(route.path), name: section.name, label: copy.ui.overview, text: section.description },
      links: pages.map((r) => {
        const { name, description } = routeName(r, names);
        const signature = r.name.kind === "signature" ? signatures.find((s) => s.key === (r.name as { key: string }).key) : undefined;
        return { href: href(r.path), name, text: description, image: signature?.image ?? coverOf(r.path), bottle: !!signature };
      }),
    };
  }
  return menus;
}
