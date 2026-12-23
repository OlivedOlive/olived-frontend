import type { Metadata } from "next";
import { InfoSection, Sources } from "@/components/site/FactBlocks";
import { PackagingRules } from "@/components/site/PackagingRules";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { PACKAGING } from "@/content/trade-facts";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/private-label/eu-packaging-rules";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Buyer tool: who is responsible for the packaging papers under Regulation (EU) 2025/40, and which papers. */
export default async function EuPackagingRulesPage() {
  const ctx = await getPageContext();
  const { copy, href, locale } = ctx;
  const c = copy.packagingRules;
  const eyebrow = copy.labelChecker.eyebrow;
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" });
  return (
    <ToolPage ctx={ctx} path={PATH} block={{ ...c, eyebrow }} anchor={{ href: "#case", label: c.planTitle }} app>
      <InfoSection id="case" n={1} eyebrow={eyebrow} title={c.title}>
        <PackagingRules l={c} materials={copy.containerPlanner.materials} quoteHref={contactHref(href, { interest: "privateLabel", topic: copy.routes.packagingRules.name })} />
      </InfoSection>
      <InfoSection id="dates" n={2} eyebrow={eyebrow} title={c.datesTitle} tinted>
        <ol className="fact-dates">
          {PACKAGING.dates.map((d, i) => (
            <li key={d}><time dateTime={d}>{date.format(new Date(d))}</time><p>{c.dates[i]}</p></li>
          ))}
        </ol>
        <div className="fact-sources"><Sources items={PACKAGING.sources} /></div>
      </InfoSection>
      <NextPages ctx={ctx} n={3} pages={["/private-label/packaging", "/private-label/label-checker", "/private-label/how-it-works"]} />
    </ToolPage>
  );
}
