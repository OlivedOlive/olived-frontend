import type { Metadata } from "next";
import { DutyFinder } from "@/components/site/DutyFinder";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { Heading, Tag } from "@/components/site/ui";
import { TARIFF_TOOLS, tariffToolsOf, tariffUrl } from "@/content/buyer-tools";
import { exportSlug, importNoteOf, markets } from "@/content/catalog";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";
import { countryName } from "@/lib/route-names";

const PATH = "/global-export/import-duties";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Buyer tool: the official tariff tool of each country of import, with the import note we keep. */
export default async function ImportDutiesPage() {
  const ctx = await getPageContext();
  const { copy, href, locale } = ctx;
  const c = copy.importDuties;
  const list = markets
    .map((m) => {
      const note = importNoteOf(m);
      return {
        code: m.code,
        name: countryName(m.code, locale),
        tools: tariffToolsOf(m.code, m.region).map((t) => ({ name: TARIFF_TOOLS[t].name, url: tariffUrl(t, m.code) })),
        note: copy.leads.country.imports[note.key],
        noteSource: note.source,
        href: href(`/global-export/${exportSlug(m.code)}`),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, locale));

  return (
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: "#finder", label: c.pickTitle }} app>
      <section id="finder" className="co-section co-fit" aria-labelledby="finder-title">
        <div className="co-head">
          <div>
            <Tag n={1}>{c.eyebrow}</Tag>
            <Heading id="finder-title">{c.title}</Heading>
          </div>
        </div>
        <DutyFinder l={c} markets={list} other={[TARIFF_TOOLS.macmap, TARIFF_TOOLS.wto]} sourceLabel={copy.ui.officialSource} />
      </section>

      <section id="lower" className="co-section co-fit co-tinted" aria-labelledby="lower-title">
        <div className="co-head">
          <div>
            <Tag n={2}>{c.eyebrow}</Tag>
            <Heading id="lower-title">{c.lowerTitle}</Heading>
          </div>
        </div>
        <ol className="co-checks co-tips">
          {c.lower.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ol>
      </section>

      <NextPages ctx={ctx} n={3} pages={["/guides/olive-oil-hs-codes", "/guides/import-documents", "/global-export"]} />
    </ToolPage>
  );
}
