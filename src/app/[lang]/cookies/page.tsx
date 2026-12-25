import type { Metadata } from "next";
import { CookieSettings } from "@/components/layout/CookieBanner";
import { InfoSection, Tips } from "@/components/site/FactBlocks";
import { InfoPage } from "@/components/site/InfoPage";
import { CHOICE_COOKIE, SEEN_COOKIE } from "@/lib/cookie-choice";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";
import { LOCALE_COOKIE } from "@/i18n/config";
import { STUDIO_LANG_COOKIE } from "@/lib/studio/i18n/config";

const PATH = "/cookies";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Every cookie of the website and the Studio, what it is for, and the visitor's choice about the optional one. */
export default async function CookiesPage() {
  const ctx = await getPageContext();
  const { t, copy, href, locale, names } = ctx;
  const c = copy.cookies;
  const name = names.copy.routes.cookies.name;
  const time = (value: number, unit: "year" | "month" | "day") => new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "long" }).format(value);
  const rows = [
    [SEEN_COOKIE, c.uses.seen, time(6, "month")],
    [CHOICE_COOKIE, c.uses.choice, time(6, "month")],
    [LOCALE_COOKIE, c.uses.language, time(1, "year")],
    // The login of olived-backend (modules/studio/auth/session.ts, SESSION_DAYS).
    ["olived_studio_session", c.uses.login, time(30, "day")],
    [STUDIO_LANG_COOKIE, c.uses.studioLanguage, time(1, "year")],
  ] as const;
  return (
    <InfoPage
      path={PATH}
      ctx={ctx}
      eyebrow={name}
      title={c.title}
      lead={c.lead}
      actions={{ primary: { href: "#choice", label: c.choiceTitle } }}
      end={{
        title: copy.business.quote.title,
        text: copy.business.quote.text,
        primary: { href: href("/contact"), label: t.common.requestQuote },
      }}
    >
      <InfoSection id="choice" n={1} eyebrow={name} title={c.choiceTitle} lead={c.ask}>
        <CookieSettings l={{ accept: c.accept, refuse: c.refuse, state: c.state }} />
      </InfoSection>
      <InfoSection id="list" n={2} eyebrow={name} title={c.listTitle} tinted>
        <div className="grade-table cookie-table">
          <table>
            <thead><tr>{c.columns.map((x) => <th key={x} scope="col">{x}</th>)}</tr></thead>
            <tbody>
              {rows.map(([cookie, use, kept]) => (
                <tr key={cookie}><th scope="row"><bdi>{cookie}</bdi></th><td>{use}</td><td>{kept}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </InfoSection>
      <InfoSection id="notes" n={3} eyebrow={name} title={copy.priceBox.rulesTitle}>
        <Tips items={c.notes} />
      </InfoSection>
    </InfoPage>
  );
}
