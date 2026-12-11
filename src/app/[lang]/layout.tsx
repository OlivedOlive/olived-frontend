import type { Metadata, Viewport } from "next";
import { Amiri, IBM_Plex_Sans_Arabic, Instrument_Sans, Instrument_Serif, Inter_Tight } from "next/font/google";
import { InlineScript } from "@/components/InlineScript";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { PageEffects } from "@/components/layout/PageEffects";
import { RouteShell } from "@/components/layout/RouteShell";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { QuoteDock } from "@/components/site/QuoteDock";
import { commercial } from "@/content/commercial";
import { getSiteCopy } from "@/content/copy";
import { buildSearchIndex } from "@/lib/search";
import { SiteJsonLd } from "@/components/site/SiteJsonLd";
import { localeDir, locales, localizeHref } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { buildMenus } from "@/lib/menu";
import { openGraphDefaults, site } from "@/lib/site";
import "../globals.css";

const serif = Instrument_Serif({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif-face",
  display: "swap",
});

const sans = Instrument_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sans-face",
  display: "swap",
});

// The home page landing design uses one neo-grotesque sans for headings and text.
const interTight = Inter_Tight({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--font-inter-tight",
  display: "swap",
});

// Arabic faces: a classic Naskh serif for headings, a clean sans for text.
// Not preloaded, so English and French pages don't download them.
const amiri = Amiri({
  subsets: ["arabic"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-amiri",
  display: "swap",
  preload: false,
});

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["300", "400", "500"],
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
  const fonts = [serif.variable, sans.variable, interTight.variable, amiri.variable, plexArabic.variable].join(" ");

  return (
    <html lang={locale} dir={localeDir[locale]} className={fonts} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <InlineScript html={themeScript} />
      </head>
      <body suppressHydrationWarning>
        {/* Without JavaScript, scroll-reveal content must still be visible. */}
        <noscript>
          <style>{`.reveal,.reveal>*,.fade-in,[data-rv],.ld-line>span{opacity:1!important;transform:none!important;filter:none!important}`}</style>
        </noscript>
        <SiteJsonLd locale={locale} description={t.meta.siteDescription} />
        <RouteShell>
          <Header
            locale={locale}
            t={t.common}
            menus={await buildMenus(locale, t)}
            search={{
              items: await buildSearchIndex(locale, t),
              labels: copy.ui.search,
              suggested: [
                `${localizeHref(locale, "/")}#export-enquiry`,
                ...["/bulk-olive-oil", "/packaged-products", "/private-label", "/quality", "/maison", "/contact"].map((p) => localizeHref(locale, p)),
                commercial.catalogue.href,
              ],
            }}
          />
          <main id="main">{children}</main>
          <Footer />
        </RouteShell>
        <WhatsAppFloat label={t.common.whatsapp} />
        <QuoteDock
          homeHref={localizeHref(locale, "/")}
          contactHref={localizeHref(locale, "/contact")}
          quoteLabel={t.common.requestQuote}
          sampleLabel={copy.ui.requestSample}
        />
        <PageEffects />
        <SmoothScroll />
      </body>
    </html>
  );
}
