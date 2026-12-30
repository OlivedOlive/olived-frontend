import type { Metadata } from "next";
import Link from "next/link";
import { FactCards, InfoSection, Tips } from "@/components/site/FactBlocks";
import { InfoPage } from "@/components/site/InfoPage";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";
import { site } from "@/lib/site";

const PATH = "/privacy";
/** The day the text was last changed. */
const UPDATED = "2026-12-30";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** What the website and the Studio keep about a person, why, and how to have it corrected or deleted. */
export default async function PrivacyPage() {
  const ctx = await getPageContext();
  const { t, copy, href, locale, names } = ctx;
  const c = copy.topics.privacy;
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(UPDATED));
  return (
    <InfoPage
      path={PATH}
      ctx={ctx}
      eyebrow={c.name}
      title={c.title}
      lead={c.lead}
      actions={{ primary: { href: "#rights", label: c.rightsTitle }, secondary: { href: href("/cookies"), label: names.copy.routes.cookies.name } }}
      end={{
        title: copy.business.quote.title,
        text: copy.business.quote.text,
        primary: { href: href("/contact"), label: t.common.requestQuote },
      }}
    >
      <InfoSection id="data" n={1} eyebrow={c.name} title={c.dataTitle} lead={c.updated.replace("{date}", date)}>
        <div className="grade-table">
          <table>
            <thead><tr>{c.columns.map((x) => <th key={x} scope="col">{x}</th>)}</tr></thead>
            <tbody>
              {c.rows.map((r) => <tr key={r.when}><th scope="row">{r.when}</th><td>{r.what}</td><td>{r.why}</td></tr>)}
            </tbody>
          </table>
        </div>
      </InfoSection>
      <InfoSection id="care" n={2} eyebrow={c.name} title={c.careTitle} tinted>
        <FactCards items={c.care} />
      </InfoSection>
      <InfoSection id="rights" n={3} eyebrow={c.name} title={c.rightsTitle}>
        <Tips items={c.rights} />
        <p className="privacy-contact">
          {c.contact} <a href={`mailto:${site.email}`} dir="ltr">{site.email}</a> · {site.name}, {t.common.address} · <Link href={href("/cookies")}>{names.copy.routes.cookies.name}</Link>
        </p>
      </InfoSection>
    </InfoPage>
  );
}
