import Image from "next/image";
import type { Metadata } from "next";
import shotFront from "@/assets/images/private-label/studio-front.jpg";
import shotProduct from "@/assets/images/private-label/studio-product.jpg";
import shotProjects from "@/assets/images/private-label/studio-projects.jpg";
import shotSides from "@/assets/images/private-label/studio-sides.jpg";
import { Photo, Section, Split, Ticks } from "@/components/site/blocks";
import { SubPage } from "@/components/site/SubPage";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/private-label/label-design";
const STUDIO = "/studio";
/** Screenshots in the order of the dictionary's captions. */
const SHOTS = [shotProduct, shotFront, shotSides, shotProjects];

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

export default async function LabelDesignPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const s = t.privateLabel.studio;

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      eyebrow={copy.privateLabelStudio.eyebrow}
      title={s.title}
      lead={s.text}
      visual={
        <div className="ux-screen">
          <Image src={shotFront} alt={s.shots[1]!.alt} sizes="(max-width: 900px) 92vw, 46vw" loading="eager" fetchPriority="high" placeholder="blur" />
        </div>
      }
      actions={{ primary: { href: STUDIO, label: s.button }, secondary: { href: href("/private-label/markets"), label: copy.routes.privateLabelMarkets.name } }}
      cta={{
        title: t.privateLabel.cta.title,
        text: s.account,
        primary: { href: STUDIO, label: t.privateLabel.cta.studio },
        secondary: { href: contactHref(href, { interest: "privateLabel", topic: t.privateLabel.hero.eyebrow }), label: t.privateLabel.cta.quote },
      }}
    >
      <Section id="features">
        <Ticks items={s.points} />
      </Section>

      <Section id="tour" tone="cream">
        {s.shots.map((shot, i) => (
          <Split key={shot.caption} reverse={i % 2 === 1} media={<Photo src={SHOTS[i]!} alt={shot.alt} />}>
            <span className="s-eyebrow">{String(i + 1).padStart(2, "0")}</span>
            <h2 className="s-h3" style={{ marginTop: 14 }}>{shot.caption.replace(/^\d+\s*·\s*/, "")}</h2>
            <p className="s-prose">{shot.alt}</p>
          </Split>
        ))}
      </Section>
    </SubPage>
  );
}
