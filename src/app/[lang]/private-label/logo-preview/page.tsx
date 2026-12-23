import type { Metadata } from "next";
import { Steps } from "@/components/site/blocks";
import { LogoPreview } from "@/components/site/LogoPreview";
import { BottleTool, ReadyLabelPreview } from "@/components/site/ReadyLabelPreview";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { Heading, Tag } from "@/components/site/ui";
import { fill } from "@/content/copy";
import { EDITOR } from "@/lib/studio/i18n/editor";
import type { StudioLocale } from "@/lib/studio/i18n/config";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/private-label/logo-preview";
const STUDIO = "/studio";
const READY = "/studio/designs/new?label=ready";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Buyer tool: the buyer's logo on a private label bottle in 3D, then the private label steps. */
export default async function LogoPreviewPage() {
  const ctx = await getPageContext();
  const { t, copy, href, locale } = ctx;
  const c = copy.logoPreview;
  const quote = contactHref(href, { interest: "privateLabel", topic: fill(copy.contactTopics.quote, { product: c.title }) });
  const preview = EDITOR[locale as StudioLocale].preview;

  return (
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: "#preview", label: c.previewTitle }} app>
      <section id="preview" className="co-section co-fit" aria-labelledby="preview-title">
        <div className="co-head">
          <div>
            <Tag n={1}>{c.eyebrow}</Tag>
            <Heading id="preview-title">{c.title}</Heading>
          </div>
        </div>
        <BottleTool
          l={c.ready}
          logo={<LogoPreview l={c} materials={copy.containerPlanner.materials} preview={preview} studioHref={STUDIO} quoteHref={quote} />}
          label={<ReadyLabelPreview l={c.ready} materials={copy.containerPlanner.materials} preview={preview} studioHref={READY} />}
        />
      </section>

      <section id="steps" className="co-section co-fit co-tinted" aria-labelledby="steps-title">
        <div className="co-head">
          <div>
            <Tag n={2}>{c.eyebrow}</Tag>
            <Heading id="steps-title">{t.privateLabel.steps.title}</Heading>
          </div>
        </div>
        <Steps items={t.privateLabel.steps.items} />
      </section>

      <NextPages ctx={ctx} n={3} pages={["/private-label/label-checker", "/private-label/label-design", "/private-label/packaging"]} />
    </ToolPage>
  );
}
