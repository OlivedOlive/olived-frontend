import type { Metadata } from "next";
import { CompanyDeck, DECK_PAGES } from "@/components/site/CompanyDeck";
import { InfoSection } from "@/components/site/FactBlocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { fill } from "@/content/copy";
import { presentation, presentationHref } from "@/content/presentation";
import { localeLabel, locales } from "@/i18n/config";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/company-presentation";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** The company presentation: the PDF in the reader's language, its slides, and the PDF in the other languages. */
export default async function CompanyPresentationPage() {
  const ctx = await getPageContext();
  const { t, copy, locale } = ctx;
  const c = copy.companyPresentation;
  const eyebrow = t.common.nav.maison;
  const facts = (l: (typeof locales)[number]) => fill(c.facts, { n: DECK_PAGES, size: `PDF · ${presentation[l]}` });
  return (
    <ToolPage ctx={ctx} path={PATH} block={{ ...c, eyebrow }} anchor={{ href: "#read", label: c.readTitle }}>
      <InfoSection id="read" n={1} eyebrow={eyebrow} title={c.readTitle}>
        <div className="deck-get">
          <a className="ux-button ux-button-primary" href={presentationHref(locale)} download>
            <span>{c.download}</span> <i aria-hidden="true">↓</i>
          </a>
          <span>{facts(locale)}</span>
        </div>
        <div className="deck-preview"><CompanyDeck ctx={ctx} /></div>
      </InfoSection>
      <InfoSection id="languages" n={2} eyebrow={eyebrow} title={c.otherTitle} tinted>
        <ul className="deck-languages">
          {locales.filter((l) => l !== locale).map((l) => (
            <li key={l}><a href={presentationHref(l)} hrefLang={l} download><span lang={l}>{localeLabel[l].name}</span> <small>PDF · {presentation[l]}</small></a></li>
          ))}
        </ul>
      </InfoSection>
      <NextPages ctx={ctx} n={3} pages={["/book-a-call", "/quality/certifications", "/maison/history"]} />
    </ToolPage>
  );
}
