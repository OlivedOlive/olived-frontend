import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import bulkOlivesHarvest from "@/assets/images/bulk-olives-harvest.jpg";
import formatFlexitank from "@/assets/images/format-flexitank.jpg";
import grovesHarvest from "@/assets/images/groves-harvest.jpg";
import heritageRuins from "@/assets/images/heritage.jpg";
import laboratory from "@/assets/images/laboratory.jpg";
import millHarvest from "@/assets/images/mill-2.jpg";
import millennialTrees from "@/assets/images/millennial-trees.jpg";
import greenOlives from "@/assets/images/story/green-olives.webp";
import harvestLadder from "@/assets/images/story/harvest-ladder.webp";
import oliveBranchSea from "@/assets/images/story/olive-branch-sea.webp";
import olivesHandCrate from "@/assets/images/story/olives-hand-crate.webp";
import oliveTreeSunset from "@/assets/images/story/olive-tree-sunset.webp";
import { alternates, localizeHref } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { rich } from "@/i18n/rich";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getDictionary();
  return {
    title: { absolute: t.meta.maison.title },
    description: t.meta.maison.description,
    alternates: alternates(locale, "/maison"),
  };
}

// Numbers stay here; labels come from the dictionary in the same order.
const figures = ["2006", "4", "1,500", "40+"];

// "Owned groves" was changed to "plantations": olived.tn does not state ownership (see AUDIT.md).
const finalStats = ["1,500", "3,000", "180"];

// One photo per step of the grove-to-shipment chain (t.home.journey.steps, same order).
const journeyImages = [harvestLadder, bulkOlivesHarvest, laboratory, greenOlives, formatFlexitank];

export default async function MaisonPage() {
  const { locale, t } = await getDictionary();
  const m = t.maison;
  const journey = t.home.journey;
  const href = (path: string) => localizeHref(locale, path);
  const varieties = m.heritage.varieties.split(/\s*·\s*/);

  return (
    <>
      {/* § 1 — HERO */}
      <section className="mn-hero mz-hero" id="hero">
        <div className="mn-hero-bg">
          <Image
            src={grovesHarvest}
            alt=""
            fill
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
            className="object-cover"
            placeholder="blur"
          />
        </div>
        <div className="mn-hero-overlay mz-hero-overlay" />
        <div className="container">
          <div className="mz-cover">
            <div className="mz-cover-top reveal">
              <span>{m.hero.eyebrow}</span>
              <span className="mz-cover-place">{m.heritage.caption}</span>
            </div>
            <h1 className="mn-hero-title mz-cover-title reveal">{rich(m.hero.title)}</h1>
            <div className="mz-cover-bar reveal">
              <dl className="mz-cover-figs">
                {figures.map((num, i) => (
                  <div key={num}>
                    <dt>{m.figures[i]}</dt>
                    <dd><bdi dir="ltr">{num}</bdi></dd>
                  </div>
                ))}
              </dl>
              <a href="#maison-intro" className="mz-cover-scroll">
                <span>{m.hero.scroll}</span>
                <svg width="12" height="18" viewBox="0 0 14 22" fill="none" aria-hidden="true">
                  <path d="M7 3v16M1 13l6 6 6-6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* § 2 — MAISON INTRO */}
      <section className="mz-intro scroll-mt-[100px]" id="maison-intro">
        <div className="container">
          <div className="mz-intro-grid">
            <div className="mz-intro-text reveal">
              <span className="mz-label">{m.intro.label}</span>
              <h2 className="mz-title">{rich(m.intro.title)}</h2>
              <p className="mz-lead">{m.intro.body}</p>
              <a href="#patrimoine" className="mz-link">
                {m.intro.more} <span className="mn-arrow" aria-hidden="true">→</span>
              </a>
            </div>

            <div className="mz-collage reveal reveal-delay-2">
              <div className="mz-collage-main">
                <Image src={millHarvest} alt="" fill sizes="(max-width: 900px) 90vw, 40vw" className="object-cover" placeholder="blur" />
              </div>
              <div className="mz-collage-small">
                <Image src={olivesHandCrate} alt="" fill sizes="(max-width: 900px) 50vw, 20vw" className="object-cover" />
              </div>
              <div className="mz-collage-badge">
                <span className="mz-badge-num">{figures[0]}</span>
                <span className="mz-badge-label">{m.figures[0]}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* § 3 — HERITAGE / LAND */}
      <section className="mz-heritage scroll-mt-[100px]" id="patrimoine">
        <div className="container">
          <div className="mz-heritage-grid">
            <div className="mz-heritage-media reveal">
              <div className="mz-heritage-img">
                <Image
                  src={millennialTrees}
                  alt={m.heritage.imageAlt}
                  fill
                  sizes="(max-width: 900px) 100vw, 50vw"
                  className="object-cover"
                  placeholder="blur"
                />
                <span className="mz-caption">{m.heritage.caption}</span>
              </div>
              <div className="mz-heritage-inset">
                <Image src={heritageRuins} alt="" fill sizes="(max-width: 900px) 40vw, 18vw" className="object-cover" placeholder="blur" />
              </div>
            </div>

            <div className="mz-heritage-content reveal reveal-delay-2">
              <span className="mz-label">{m.heritage.label}</span>
              <h2 className="mz-title">{rich(m.heritage.title)}</h2>
              <blockquote className="mz-poem">
                <span className="mz-poem-mark" aria-hidden="true">“</span>
                <p>{rich(m.heritage.poem)}</p>
              </blockquote>
              <ul className="mz-chips" aria-label={m.heritage.label}>
                {varieties.map((v) => (
                  <li key={v}>{v}</li>
                ))}
              </ul>
            </div>
          </div>

          <ul className="mz-facts reveal">
            {m.heritage.facts.map((fact, i) => (
              <li key={fact} className="mz-fact">
                <span className="mz-fact-n">{String(i + 1).padStart(2, "0")}</span>
                <p>{rich(fact)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* § 4 — GROVE TO SHIPMENT */}
      <section className="mz-journey" id="parcours">
        <div className="container">
          <div className="mz-journey-head reveal">
            <span className="mz-label">{journey.eyebrow}</span>
            <h2 className="mz-title">{rich(journey.title)}</h2>
          </div>
          <ol className="mz-steps reveal">
            {journey.steps.map((s, i) => (
              <li key={s.step} className="mz-step">
                <div className="mz-step-img">
                  <Image src={journeyImages[i]} alt="" fill sizes="(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 20vw" className="object-cover" />
                  <span className="mz-step-n">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <div className="mz-step-body">
                  <span className="mz-step-fact">{s.fact}</span>
                  <h3>{s.step}</h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* § 5 — SINGLE-SOURCE PHILOSOPHY */}
      <section className="mn-philosophy mz-philosophy" id="terroir">
        <div className="mn-philosophy-bg">
          <Image src={oliveBranchSea} alt="" fill sizes="100vw" className="object-cover" />
        </div>
        <div className="mn-philosophy-overlay" />
        <div className="container">
          <div className="mn-philosophy-content reveal">
            <span className="mn-eyebrow-gold">{m.philosophy.eyebrow}</span>
            <h2 className="mn-philosophy-title">{rich(m.philosophy.title)}</h2>
            <p className="mn-philosophy-sub">{m.philosophy.sub}</p>
            <div className="mn-philosophy-actions">
              <Link href={href("/contact")} className="mn-btn-gold">
                {m.philosophy.primary}
              </Link>
              <Link href={href("/bulk-olive-oil")} className="mn-btn-ghost">
                {m.philosophy.secondary}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* § 6 — FINAL CTA */}
      <section className="mz-final" id="contact-cta">
        <div className="container">
          <div className="mz-final-card reveal">
            <div className="mz-final-bg">
              <Image src={oliveTreeSunset} alt="" fill sizes="(max-width: 1400px) 100vw, 1400px" className="object-cover" />
            </div>
            <div className="mz-final-inner">
              <div className="mz-final-cta">
                <h2 className="mz-final-title">{rich(m.final.title)}</h2>
                <p className="mz-final-sub">{m.final.sub}</p>
                <div className="mz-final-actions">
                  <Link href={href("/contact")} className="mn-btn-gold">
                    {t.common.requestQuote}
                  </Link>
                  <Link href={href("/contact#become-distributor")} className="mn-btn-ghost-light">
                    {t.common.becomeDistributor}
                  </Link>
                </div>
              </div>
              <div className="mz-final-stats">
                {finalStats.map((num, i) => (
                  <div className="mz-fstat" key={num}>
                    <span className="mz-fstat-num">{num}</span>
                    <span className="mz-fstat-label">{m.final.stats[i]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
