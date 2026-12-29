import type { Metadata } from "next";
import { FactCards, InfoSection, Sources } from "@/components/site/FactBlocks";
import { Faq } from "@/components/site/blocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { TasteFinder } from "@/components/site/TopicTools";
import { VARIETY_SOURCES } from "@/content/buyer-tools";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/solutions/taste-finder";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Buyer tool: four questions lead to a taste, the oil to start with and a sample request. */
export default async function TasteFinderPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const c = copy.topics.taste;
  const { collection } = t.packaged;
  const names = {
    sun: collection.sun.title, grove: collection.grove.title, organic: collection.organic.title,
    evoo: t.bulk.conventional.title, organicEvoo: t.bulk.organic.title,
  };
  return (
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: "#finder", label: c.resultTitle }} app>
      <InfoSection id="finder" n={1} eyebrow={c.eyebrow} title={c.name}>
        <TasteFinder l={c} names={names} contact={contactHref(href, { interest: "sample", topic: c.name })} />
      </InfoSection>
      <InfoSection id="taste" n={2} eyebrow={c.eyebrow} title={c.pointsTitle} tinted>
        <FactCards items={c.points} />
        <div className="fact-sources"><Sources items={VARIETY_SOURCES.slice(0, 2)} /></div>
      </InfoSection>
      <InfoSection id="questions" n={3} eyebrow={c.eyebrow} title={copy.topics.questions}>
        <Faq items={c.faq} />
      </InfoSection>
      <NextPages ctx={ctx} n={4} pages={["/sample-box", "/guides/chemlali-chetoui-picual", "/packaged-products"]} />
    </ToolPage>
  );
}
