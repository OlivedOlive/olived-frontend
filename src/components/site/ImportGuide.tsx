import { FactCards, InfoSection, Sources, Tips } from "@/components/site/FactBlocks";
import { Faq } from "@/components/site/blocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { fill } from "@/content/copy";
import { IMPORT_GUIDES, IMPORT_GUIDES_CHECKED_ON, type ImportGuideKey } from "@/content/topic-facts";
import { getPageContext } from "@/lib/page-context";

type Figure = number | string | { percent: number };

/** What an importer of Tunisian olive oil prepares for one country: the figures and their sources, four steps, tips and questions. */
export async function ImportGuide({ guide, path }: { guide: ImportGuideKey; path: string }) {
  const ctx = await getPageContext();
  const { copy, locale } = ctx;
  const facts = IMPORT_GUIDES[guide];
  const c = copy.topics[guide];
  // The words every import guide shares are written once, with the Brazil guide.
  const { eyebrow, dataTitle, pointsTitle } = copy.topics.brazil;
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(IMPORT_GUIDES_CHECKED_ON));
  const show = (f: Figure) =>
    typeof f === "string" ? f : typeof f === "number" ? new Intl.NumberFormat(locale).format(f) : new Intl.NumberFormat(locale, { style: "percent" }).format(f.percent / 100);
  return (
    <ToolPage ctx={ctx} path={path} block={{ ...c, eyebrow }} anchor={{ href: "#steps", label: pointsTitle }}>
      <InfoSection id="figures" n={1} eyebrow={eyebrow} title={dataTitle} lead={fill(copy.topics.checked, { date })}>
        <ul className="tn-figures fact-figures">
          {(["a", "b", "c"] as const).map((key, i) => (
            <li key={key}><strong dir="ltr">{show(facts.figures[i]!)}</strong><span>{c.figures[key]}</span></li>
          ))}
        </ul>
        <div className="fact-sources"><Sources items={facts.sources} /></div>
      </InfoSection>
      <InfoSection id="steps" n={2} eyebrow={eyebrow} title={pointsTitle} tinted>
        <FactCards numbered items={c.points} />
      </InfoSection>
      <InfoSection id="tips" n={3} eyebrow={eyebrow} title={copy.guides.tipsTitle}>
        <Tips items={c.tips} />
      </InfoSection>
      <InfoSection id="questions" n={4} eyebrow={eyebrow} title={copy.topics.questions}>
        <Faq items={c.faq} />
      </InfoSection>
      <NextPages ctx={ctx} n={5} pages={facts.next} />
    </ToolPage>
  );
}
