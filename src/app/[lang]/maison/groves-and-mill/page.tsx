import ancientOliveTrunk from "@/assets/images/site/ancient-olive-trunk.webp";
import millTanks from "@/assets/images/site/mill-tanks.webp";
import type { Metadata } from "next";
import { Facts, Photo, Section, Split } from "@/components/site/blocks";
import { SubPage } from "@/components/site/SubPage";
import { figures } from "@/content/catalog";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/maison/groves-and-mill";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

export default async function GrovesAndMillPage() {
  const ctx = await getPageContext();
  const { t, copy, href, locale } = ctx;
  const c = copy.maisonGroves;
  const n = (v: number) => v.toLocaleString(locale === "ar" ? "en-US" : locale);
  const stats = t.home.stats.labels;

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      eyebrow={c.eyebrow}
      title={c.title}
      lead={c.lead}
      cta={{ title: t.home.cta.title, text: t.home.cta.text, primary: { href: contactHref(href, {}), label: t.common.requestQuote } }}
    >
      <Section>
        <Facts
          items={[
            { label: stats[0]!, value: n(figures.hectares) },
            { label: stats[1]!, value: n(figures.tonnesPerYear) },
            { label: stats[3]!, value: n(figures.extractionTonnesPerDay) },
            { label: stats[2]!, value: n(figures.storageTonnes) },
          ]}
        />
      </Section>

      <Section id="site" tone="cream">
        <Split media={<Photo src={ancientOliveTrunk} alt={t.maison.heritage.imageAlt} />}>
          <h2 className="s-h3">{c.grovesTitle}</h2>
          <p className="s-prose">{c.grovesText}</p>
          <h3 className="s-h3" style={{ marginTop: 28 }}>{c.varietiesTitle}</h3>
          <ul className="s-chips">
            {t.maison.heritage.varieties.split("·").map((v) => <li key={v}>{v.trim()}</li>)}
          </ul>
        </Split>
        <Split reverse media={<Photo src={millTanks} alt="" />}>
          <h2 className="s-h3">{c.millTitle}</h2>
          <p className="s-prose">{c.millText}</p>
          <p className="s-note">{t.quality.mills.title}</p>
        </Split>
        <div className="s-panel" style={{ marginTop: "clamp(48px, 6vw, 96px)" }}>
          <h2 className="s-h3">{c.storageTitle}</h2>
          <p>{c.storageText}</p>
        </div>
      </Section>
    </SubPage>
  );
}
