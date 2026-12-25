import { NextResponse, type NextRequest } from "next/server";
import { covers, openParent, type PageStates } from "./lib/closed-pages";
import { apiUrl } from "./lib/site";
import { defaultLocale, isLocale, LOCALE_COOKIE, locales, matchLocale, type Locale } from "./i18n/config";

/** Saved choice first, then the browser's Accept-Language, then English. */
function pickLocale(request: NextRequest): Locale {
  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  if (saved && isLocale(saved)) return saved;

  const header = request.headers.get("accept-language") ?? "";
  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { lang: matchLocale(tag ?? ""), q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  for (const { lang } of ranked) if (lang) return lang;
  return defaultLocale;
}

/** The hidden and closed pages, kept in this server's memory so a visitor never waits for them. */
let states: PageStates = { hidden: [], removed: [] };
let readAt = 0;
let reading: Promise<void> | null = null;

function readStates() {
  reading ??= fetch(`${apiUrl}/api/site-pages`, { cache: "no-store", signal: AbortSignal.timeout(1000) })
    .then(async (response) => {
      if (response.ok) states = (await response.json()) as PageStates;
    })
    // Without an answer the last known pages stay; a website whose API is down shows everything.
    .catch(() => {})
    .finally(() => {
      readAt = Date.now();
      reading = null;
    });
  return reading;
}

/** Read again in the background every few seconds; only after a quiet minute does a request wait for it. */
async function pageStates(): Promise<PageStates> {
  const age = Date.now() - readAt;
  if (age > 60_000) await readStates();
  else if (age > 3_000) void readStates();
  return states;
}

/** Sends /maison to /fr/maison (etc.) so every page lives under a language prefix, and the visitors of a closed page to the section above it. */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasLocale = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  // OLIVED Studio (app/studio) has no language prefix: its language is a cookie (lib/studio/i18n).
  const isStudio = pathname === "/studio" || pathname.startsWith("/studio/");
  // The price box other websites show (app/embed) has its language at the end of its address.
  const isEmbed = pathname.startsWith("/embed/");
  // Files (favicon.svg, og-image.jpg, robots.txt…) are served as they are.
  if (hasLocale) {
    const [, lang, ...rest] = pathname.split("/");
    const page = `/${rest.join("/")}`.replace(/\/$/, "") || "/";
    const { hidden, removed } = await pageStates();
    if (covers(removed, page)) {
      const url = request.nextUrl.clone();
      const parent = openParent(page, removed);
      url.pathname = `/${lang}${parent === "/" ? "" : parent}`;
      return NextResponse.redirect(url);
    }
    if (!covers(hidden, page)) return;
    // A hidden page still opens for who has its address, but search engines drop it.
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex");
    return response;
  }
  if (isStudio || isEmbed || /\.[a-z0-9]+$/i.test(pathname)) return;

  const url = request.nextUrl.clone();
  url.pathname = `/${pickLocale(request)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals and the API; files with an extension are skipped in the function above.
  matcher: ["/((?!_next/static|_next/image|api).*)"],
};
