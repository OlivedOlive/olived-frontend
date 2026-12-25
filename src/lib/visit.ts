import { countReturn, refusesCounting } from "./cookie-choice";
import { apiUrl } from "./site";

/**
 * Where this visit began and which page is open now. Kept in the page's memory only (no cookie, no
 * browser storage), so it is gone when the site is closed. Sent with a request the visitor writes,
 * so the team knows which page brought it, and used by the visit counter (VisitCounter).
 */
export type Visit = { page?: string; landing?: string; referrer?: string };
const visit: Visit = {};

export const currentVisit = (): Visit => ({ ...visit });

/** The website named in the link itself: ChatGPT writes utm_source=chatgpt.com, and its app sends no referrer. */
function namedInLink(): string {
  const source = new URLSearchParams(location.search).get("utm_source")?.toLowerCase() ?? "";
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(source) ? source.slice(0, 80) : "";
}

/** Name of the website before this one; empty for a direct visit or a link inside the site. */
function cameFrom(): string {
  try {
    const { host } = new URL(document.referrer);
    return host === location.host ? "" : host.slice(0, 80);
  } catch {
    return namedInLink();
  }
}

/** Notes the opened page (without its language) and counts it, unless the browser asks not to. */
export function seePage(path: string, locale: string) {
  if (visit.page === path) return;
  const first = visit.landing === undefined;
  visit.page = path;
  if (first) {
    visit.landing = path;
    visit.referrer = cameFrom();
  }
  if (refusesCounting()) return;
  countReturn();
  const body = { path, locale, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone ?? "", referrer: first ? visit.referrer : "", touch: navigator.maxTouchPoints > 1 };
  // A count that fails is not worth an error on the page.
  fetch(`${apiUrl}/api/visits`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), keepalive: true }).catch(() => {});
}
