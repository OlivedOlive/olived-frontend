import type { Metadata } from "next";
import { Cormorant_Garamond, Montserrat } from "next/font/google";
import { Suspense } from "react";
import { ClosedLinks } from "@/components/ClosedLinks";
import { InlineScript } from "@/components/InlineScript";
import { ConfirmHost } from "@/components/studio/ConfirmDialog";
import { PreferencesSync } from "@/components/studio/PreferencesSync";
import { PREFERENCES_SCRIPT } from "@/lib/studio/preferences-script";
import { StudioI18nProvider } from "@/lib/studio/i18n/client";
import { getStudioI18n } from "@/lib/studio/i18n/server";
import "./studio.css";

// The studio has its own root layout (the website's is app/[lang]/layout.tsx), so the two
// never share styles. Moving between them is a full page load.

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400"],
  variable: "--font-cormorant",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500"],
  variable: "--font-montserrat",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getStudioI18n();
  return {
    title: { default: "OLIVED Studio", template: "%s | OLIVED Studio" },
    description: m.meta.description,
    robots: { index: false },
  };
}

export default function StudioRootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The settings script sets data-theme (and text size, motion) on <html> before React loads.
    <html lang="en" className={`${cormorant.variable} ${montserrat.variable}`} suppressHydrationWarning>
      <head>
        <InlineScript html={PREFERENCES_SCRIPT} />
        <ClosedLinks />
      </head>
      {/* Browser extensions (ColorZilla, Grammarly…) add attributes to <body> before React loads.
          This ignores attribute differences on this tag only, like the website's root layout. */}
      <body className="min-h-screen" suppressHydrationWarning>
        {/* With Cache Components, reading cookies() must happen inside a Suspense boundary. */}
        <Suspense>
          <StudioLanguage>{children}</StudioLanguage>
        </Suspense>
        <PreferencesSync />
      </body>
    </html>
  );
}

/**
 * The visitor's language for every Studio page. lang and dir sit on this wrapper (and on <html>, set by
 * the provider once in the browser), so Arabic reads right to left from the first paint.
 */
async function StudioLanguage({ children }: { children: React.ReactNode }) {
  const { locale, dir, m } = await getStudioI18n();
  return (
    <div lang={locale} dir={dir} className="studio-root">
      <StudioI18nProvider locale={locale} messages={m}>{children}<ConfirmHost /></StudioI18nProvider>
    </div>
  );
}
