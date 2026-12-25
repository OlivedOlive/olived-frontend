import { pageStates } from "@/lib/site-pages";

/**
 * The last word on links to pages the director hid or closed. The menus, the footer, the search and the
 * lists leave them out themselves (listedPages); this covers every button and card written inside a page.
 * In the middle of a sentence the words stay, as plain text. `locale`: on the website, not in the Studio.
 */
export async function ClosedLinks({ locale }: { locale?: string }) {
  const { hidden, removed } = await pageStates();
  const rules: string[] = [];
  if (removed.includes("/studio/register")) rules.push('a[href^="/studio/register"]{display:none!important}');
  const pages = locale ? [...hidden, ...removed].filter((page) => !page.startsWith("/studio")) : [];
  if (pages.length > 0) {
    // The page itself, a part of it, or a page under it.
    const links = pages.map((page) => `/${locale}${page}`).flatMap((at) => [`[href="${at}"]`, ...["/", "#", "?"].map((next) => `[href^="${at}${next}"]`)]).join(",");
    rules.push(`a:is(${links}),li:has(>a:is(${links}):only-child){display:none!important}`);
    rules.push(`p a:is(${links}){display:inline!important;color:inherit!important;text-decoration:none!important;pointer-events:none}`);
  }
  return rules.length > 0 ? <style>{rules.join("")}</style> : null;
}
