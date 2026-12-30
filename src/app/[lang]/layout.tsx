import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import { ClosedLinks } from "@/components/ClosedLinks";
import { InlineScript } from "@/components/InlineScript";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { DeveloperCard } from "@/components/layout/DeveloperCard";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { RouteShell } from "@/components/layout/RouteShell";
import { ScrollMotion } from "@/components/layout/ScrollMotion";
import { ThemeSync } from "@/components/layout/ThemeToggle";
import { VisitCounter } from "@/components/layout/VisitCounter";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { QuoteDock } from "@/components/site/QuoteDock";
import { getSiteCopy } from "@/content/copy";
import { buildSearchIndex } from "@/lib/search";
import { SiteJsonLd } from "@/components/site/SiteJsonLd";
import { localeDir, locales, localizeHref } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { installScript } from "@/lib/install";
import { cyrillic, sans } from "@/lib/fonts";
import { buildMenus } from "@/lib/menu";
import { openGraphDefaults, site } from "@/lib/site";
import { listedPages } from "@/lib/site-pages";
import "../globals.css";

// The Arabic face, for headings and text. Not preloaded, so the other pages don't download it.
const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
  preload: false,
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return {
    metadataBase: new URL(site.url),
    title: { default: t.meta.siteTitle, template: t.meta.titleTemplate },
    description: t.meta.siteDescription,
    icons: {
      // app/favicon.ico is picked up automatically; the SVG is offered alongside it.
      icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
      apple: "/apple-touch-icon.png",
    },
    openGraph: openGraphDefaults(t.meta.ogImageAlt),
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f6ef" },
    { media: "(prefers-color-scheme: dark)", color: "#0f120b" },
  ],
};

/**
 * Sets the theme before first paint (no flash): the saved choice, otherwise the device
 * setting. CSS keys every dark rule on <html data-theme="dark">.
 */
const themeScript = `(function(){var d=document.documentElement,t;try{t=localStorage.getItem("theme")}catch(e){}if(t!=="dark"&&t!=="light")t=window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";d.setAttribute("data-theme",t)})()`;

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const { locale, t } = await getDictionary();
  const copy = await getSiteCopy(locale);
  const listed = await listedPages();
  const fonts = [sans.variable, cyrillic.variable, plexArabic.variable].join(" ");

  return (
    <html lang={locale} dir={localeDir[locale]} className={fonts} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <InlineScript html={themeScript} />
        <InlineScript html={installScript} />
        <ClosedLinks locale={locale} />
      </head>
      <body suppressHydrationWarning>
        <SiteJsonLd locale={locale} description={t.meta.siteDescription} />
        <RouteShell>
          <Header
            locale={locale}
            t={t.common}
            menus={await buildMenus(locale, t)}
            toolsLabel={copy.ui.menuTools}
            search={{
              items: await buildSearchIndex(locale, t),
              labels: copy.ui.search,
              suggested: [
                `${localizeHref(locale, "/")}#quote`,
                ...["/bulk-olive-oil", "/packaged-products", "/private-label", "/global-export", "/quality"].filter(listed).map((p) => localizeHref(locale, p)),
                `${localizeHref(locale, "/quality/certifications")}#catalogue`,
              ],
            }}
          />
          <main id="main">{children}</main>
          <Footer />
        </RouteShell>
        <ThemeSync />
        <ScrollMotion />
        <VisitCounter locale={locale} />
        <CookieBanner
          l={{ title: copy.cookies.title, ask: copy.cookies.ask, accept: copy.cookies.accept, refuse: copy.cookies.refuse }}
          more={copy.routes.cookies.name}
          href={localizeHref(locale, "/cookies")}
        />
        <DeveloperCard labels={{ developedBy: t.footer.developedBy, portfolio: t.footer.portfolio, developer: t.footer.developer }} />
        <WhatsAppFloat label={t.common.whatsapp} />
        <QuoteDock
          homeHref={localizeHref(locale, "/")}
          contactHref={localizeHref(locale, "/contact")}
          quoteLabel={t.common.requestQuote}
          sampleLabel={t.common.categories.sample}
        />
      </body>
    </html>
  );
}
