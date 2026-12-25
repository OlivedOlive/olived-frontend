import type { Metadata } from "next";
import shotFront from "@/assets/images/private-label/studio-front.webp";
import shotProduct from "@/assets/images/private-label/studio-product.webp";
import shotProjects from "@/assets/images/private-label/studio-projects.webp";
import shotSides from "@/assets/images/private-label/studio-sides.webp";
import { Section } from "@/components/site/blocks";
import { SubPage } from "@/components/site/SubPage";
import { StudioShowcase } from "@/components/landing/StudioShowcase";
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
  const quote = contactHref(href, { interest: "privateLabel" });

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      eyebrow={copy.privateLabelStudio.eyebrow}
      title={s.title}
      lead={s.text}
      stage="ux-studio-stage"
      visual={<StudioShowcase shots={s.shots} images={SHOTS} first />}
      actions={{ primary: { href: STUDIO, label: s.button }, secondary: { href: quote, label: t.privateLabel.cta.quote } }}
      cta={{
        title: t.privateLabel.cta.title,
        text: s.account,
        primary: { href: quote, label: t.privateLabel.cta.quote },
        secondary: { href: STUDIO, label: t.privateLabel.cta.studio },
      }}
    >
      <Section id="features">
        <ul className="ux-studio-points">
          {s.points.map((point) => <li key={point}>{point}</li>)}
        </ul>
      </Section>
    </SubPage>
  );
}
