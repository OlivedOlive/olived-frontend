import type { Metadata } from "next";
import Link from "next/link";
import { StudioShowcase } from "@/components/landing/StudioShowcase";
import { PrivateLabelMark } from "@/components/landing/PrivateLabelMark";
import shotFront from "@/assets/images/private-label/studio-front.jpg";
import shotProduct from "@/assets/images/private-label/studio-product.jpg";
import shotProjects from "@/assets/images/private-label/studio-projects.jpg";
import shotSides from "@/assets/images/private-label/studio-sides.jpg";
import { alternates, localizeHref } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getDictionary();
  return {
    title: { absolute: t.meta.privateLabel.title },
    description: t.meta.privateLabel.description,
    alternates: alternates(locale, "/private-label"),
  };
}

/** Screenshots of OLIVED Studio, in the order of the dictionary's captions. */
const SHOTS = [shotProduct, shotFront, shotSides, shotProjects];

/** OLIVED Studio is its own part of the site (no language prefix), so it is a full page load. */
const STUDIO_URL = "/studio";

export default async function PrivateLabelPage() {
  const { locale, t } = await getDictionary();
  const p = t.privateLabel;
  const href = (path: string) => localizeHref(locale, path);

  return (
    <>
      <section className="plb-hero">
        <div className="container plb-hero-grid">
          <div className="plb-hero-copy reveal">
            <span className="eyebrow-dark">{p.hero.eyebrow}</span>
            <h1>
              <span className="plb-title-soft">{p.hero.title}</span>
              <span className="plb-title-strong">{p.hero.titleStrong}</span>
            </h1>
            <p className="lead">{p.hero.lead}</p>
            <div className="plb-actions">
              <a href={STUDIO_URL} className="btn btn-primary">{p.hero.studio} →</a>
              <Link href={href("/contact")} className="btn btn-outline">{p.hero.quote}</Link>
            </div>
          </div>
          <div className="plb-hero-media reveal reveal-delay-1">
            <div style={{ background: "#F4EFE3", aspectRatio: "4 / 3", display: "grid", placeItems: "center", padding: "8%" }}>
              <PrivateLabelMark locale={locale} id="plb-hero-mark" title={p.hero.imageAlt} />
            </div>
          </div>
        </div>
      </section>

      <section className="section section-cream">
        <div className="container">
          <div className="section-header centered reveal">
            <span className="eyebrow-dark">{p.why.eyebrow}</span>
            <h2>{p.why.title}</h2>
          </div>
          <div className="plb-why mt-12">
            {p.why.items.map((item, i) => (
              <article key={item.title} className={`plb-why-card reveal${i ? ` reveal-delay-${Math.min(i, 3)}` : ""}`}>
                <span className="plb-why-n">{String(i + 1).padStart(2, "0")}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section plb-studio-section" id="studio">
        <div className="container">
          <div className="plb-studio-head">
            <div className="reveal">
              <span className="eyebrow-dark">{p.studio.eyebrow}</span>
              <h2>{p.studio.title}</h2>
              <p className="lead">{p.studio.text}</p>
            </div>
            <div className="plb-studio-side reveal reveal-delay-1">
              <ul className="plb-points">
                {p.studio.points.map((point) => <li key={point}>{point}</li>)}
              </ul>
              <a href={STUDIO_URL} className="btn btn-primary">{p.studio.button} →</a>
              <p className="plb-note">{p.studio.account}</p>
            </div>
          </div>
          <div className="reveal reveal-delay-1">
            <StudioShowcase shots={p.studio.shots} images={SHOTS} />
          </div>
        </div>
      </section>

      <section className="section-sm section-cream">
        <div className="container">
          <div className="section-header centered reveal">
            <span className="eyebrow-dark">{p.steps.eyebrow}</span>
            <h2>{p.steps.title}</h2>
          </div>
          <ol className="plb-steps reveal">
            {p.steps.items.map((step, i) => (
              <li key={step.title}>
                <span className="plb-step-n">{i + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header centered reveal">
            <span className="eyebrow-dark">{p.formats.eyebrow}</span>
            <h2>{p.formats.title}</h2>
          </div>
          <div className="plb-formats mt-12">
            {p.formats.cards.map((card, i) => (
              <article key={card.title} className={`plb-format reveal${i ? ` reveal-delay-${i}` : ""}`}>
                <span className="plb-format-kicker">{card.kicker}</span>
                <h3>{card.title}</h3>
                <p>{card.text}</p>
                <ul>{card.items.map((item) => <li key={item}>{item}</li>)}</ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <div className="cta-band">
        <div className="container plb-cta">
          <div className="reveal">
            <h2>{p.cta.title}</h2>
            <p>{p.cta.text}</p>
          </div>
          <div className="plb-actions reveal reveal-delay-1">
            <a href={STUDIO_URL} className="btn btn-gold">{p.cta.studio} →</a>
            <Link href={href("/contact")} className="btn btn-outline-light">{p.cta.quote}</Link>
          </div>
        </div>
      </div>
    </>
  );
}
