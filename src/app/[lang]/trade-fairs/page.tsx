import type { Metadata } from "next";
import { LeadForm } from "@/components/forms/LeadForm";
import { InfoSection } from "@/components/site/FactBlocks";
import { InfoPage } from "@/components/site/InfoPage";
import { NextPages } from "@/components/site/ToolPage";
import { tradeFairs } from "@/content/catalog";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";
import { countryName } from "@/lib/route-names";

const PATH = "/trade-fairs";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** English city names, as the sales team reads the request ("Gulfood (Dubai)"). */
const EN_CITY = { paris: "Paris", cologne: "Cologne", dubai: "Dubai" } as const;

/**
 * The trade fairs where buyers can meet OLIVED, and a form to book a meeting. No dates or stand
 * numbers: the team confirms them to each buyer who books.
 */
export default async function TradeFairsPage() {
  const ctx = await getPageContext();
  const { t, copy, href, locale } = ctx;
  const f = copy.leads.fairs;

  return (
    <InfoPage
      path={PATH}
      ctx={ctx}
      eyebrow={f.eyebrow}
      title={f.title}
      lead={f.lead}
      actions={{ primary: { href: "#book", label: f.submit }, secondary: { href: href("/newsletter"), label: copy.routes.newsletter.name } }}
      end={{
        title: copy.leads.harvest.title,
        text: copy.leads.harvest.lead,
        primary: { href: href("/harvest-report"), label: copy.leads.harvest.submit },
        secondary: { href: href("/newsletter"), label: copy.routes.newsletter.name },
      }}
    >
      <InfoSection id="fairs" n={1} eyebrow={f.eyebrow} title={copy.routes.tradeFairs.name} lead={f.note}>
        <ol className="ux-fairs">
          {tradeFairs.map((fair, i) => (
            <li key={fair.key}>
              <span className="ux-fairs-n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <h3>{fair.name}</h3>
              <p className="ux-fairs-place">{f[fair.city]}, {countryName(fair.country, locale)}</p>
              <p className="ux-fairs-rhythm">{f[fair.rhythm]}</p>
              <a href={fair.site} target="_blank" rel="noopener noreferrer" className="ux-fairs-site">
                {copy.ui.officialSource} <span aria-hidden="true">↗</span>
                <span className="sr-only"> ({copy.ui.newTab})</span>
              </a>
            </li>
          ))}
        </ol>
      </InfoSection>

      <InfoSection id="book" n={2} eyebrow={f.eyebrow} title={f.formTitle} lead={f.lead}>
        <div className="info-form">
          <LeadForm
            kind="fair"
            t={t.form}
            l={copy.leads.form}
            submit={f.submit}
            done={f.done}
            fairs={tradeFairs.map((fair) => ({ value: `${fair.name} (${EN_CITY[fair.city]})`, label: `${fair.name} · ${f[fair.city]}` }))}
          />
        </div>
      </InfoSection>

      <NextPages ctx={ctx} n={3} pages={["/sample-box", "/solutions", "/packaged-products/distributors"]} />
    </InfoPage>
  );
}
