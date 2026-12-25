import type { Metadata } from "next";
import { FactCards, InfoSection, Sources, Tips } from "@/components/site/FactBlocks";
import { Faq } from "@/components/site/blocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { StorageCheck } from "@/components/site/TopicTools";
import { STORAGE_SOURCES } from "@/content/topic-facts";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/quality/storage-and-shelf-life";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** How light, heat and the pack age the oil: a short check, then what the studies measured. */
export default async function StoragePage() {
  const ctx = await getPageContext();
  const { copy } = ctx;
  const c = copy.topics.storage;
  return (
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: "#check", label: c.toolTitle }} app>
      <InfoSection id="check" n={1} eyebrow={c.eyebrow} title={c.name}>
        <StorageCheck l={c} />
      </InfoSection>
      <InfoSection id="studies" n={2} eyebrow={c.eyebrow} title={c.pointsTitle} tinted>
        <FactCards items={c.points} />
        <div className="fact-sources"><Sources items={STORAGE_SOURCES} /></div>
      </InfoSection>
      <InfoSection id="tips" n={3} eyebrow={c.eyebrow} title={copy.guides.tipsTitle}>
        <Tips items={c.tips} />
      </InfoSection>
      <InfoSection id="questions" n={4} eyebrow={c.eyebrow} title={copy.topics.questions}>
        <Faq items={c.faq} />
      </InfoSection>
      <NextPages ctx={ctx} n={5} pages={["/solutions/packaging-finder", "/packaged-products/tins", "/bulk-olive-oil/formats"]} />
    </ToolPage>
  );
}
