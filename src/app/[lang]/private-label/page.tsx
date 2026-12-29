import type { Metadata } from "next";
import Link from "next/link";
import labAnalyst from "@/assets/images/quality/lab-analyst.webp";
import bottling from "@/assets/images/company/bottling.webp";
import olivesHands from "@/assets/images/company/olives-hands.webp";
import packGlass from "@/assets/images/private-label/pack-glass.webp";
import packPet from "@/assets/images/private-label/pack-pet.webp";
import packTin from "@/assets/images/private-label/pack-tin.webp";
import yourLogo from "@/assets/images/site/private-label-logo.webp";
import { PrefillLink } from "@/components/forms/QuotePrefill";
import { QuoteSection } from "@/components/forms/QuoteSection";
import { PrivateLabelMark } from "@/components/landing/PrivateLabelMark";
import { CompanyPhoto } from "@/components/site/CompanyPhoto";
import { LineIcon } from "@/components/site/LineIcon";
import { StudioDemo } from "@/components/site/StudioDemo";
import { Button, Heading, Hero, Tag, UxPage } from "@/components/site/ui";
import { markets, marketSlug, type Market } from "@/content/catalog";
import { menuLines, type MenuPath } from "@/content/menu-lines";
import { alternates } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { contactHref, getPageContext } from "@/lib/page-context";
import { site } from "@/lib/site";
import { countryName, linkName } from "@/lib/route-names";
import { listedPages } from "@/lib/site-pages";
import { EDITOR } from "@/lib/studio/i18n/editor";
import type { StudioLocale } from "@/lib/studio/i18n/config";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getDictionary();
  return {
    title: { absolute: t.meta.privateLabel.title },
    description: t.meta.privateLabel.description,
    alternates: alternates(locale, "/private-label"),
  };
}

/** The tools and guides of the section, in one short list before the form. */
const TOOLS = [
  "/private-label/label-design", "/private-label/label-checker", "/private-label/white-label-or-private-label",
  "/private-label/bottle-at-origin", "/private-label/organic", "/private-label/eu-packaging-rules",
] as const satisfies readonly MenuPath[];
/** One photo for each reason and each material, in the dictionary's order. */
const WHY_PHOTOS = [olivesHands, labAnalyst, yourLogo, bottling];
const PACK_PHOTOS = [packGlass, packPet, packTin];
/** OLIVED Studio is its own part of the site (no language prefix), so it is a full page load. */
const STUDIO_URL = "/studio";
const REGIONS: Market["region"][] = ["europe", "americas", "gulf", "asia", "oceania"];

/**
 * Private Label, in the style of the company, quality and bulk pages: the opening with the drawn mark, why,
 * the way from the idea to the shelf and the three ways to start, the packs, the label on a 3D pack, the countries
 * with a label template, the tools, and the private label form.
 */
export default async function PrivateLabelPage() {
  const ctx = await getPageContext();
  const { locale, t, copy, href, names } = ctx;
  const p = t.privateLabel;
  const { start } = copy.business;
  const collator = new Intl.Collator(locale);
  const lines = menuLines[locale];
  const listed = await listedPages();
  const tools = TOOLS.filter(listed);

  return (
    <UxPage className="ux-company">
      <Hero
        size="main"
        tag={p.hero.eyebrow}
        title={`${p.hero.title}\n${p.hero.titleStrong}`}
        lead={p.hero.lead}
        actions={[
          { href: "#quote", label: p.hero.quote },
          { href: "#start", label: start.label },
          { href: contactHref(href, { interest: "sample" }), label: t.common.categories.sample },
        ]}
        visual={
          <div className="ux-mark">
            <PrivateLabelMark locale={locale} id="plb-hero-mark" title={p.hero.imageAlt} />
          </div>
        }
      />

      {/* 01 — why */}
      <section id="why" className="co-section co-fit" aria-labelledby="why-title">
        <div className="co-head co-head-wide">
          <div>
            <Tag n={1}>{p.why.eyebrow}</Tag>
            <Heading id="why-title">{p.why.title}</Heading>
          </div>
        </div>
        <ul className="co-trace co-four pl-why">
          {p.why.items.map((item, i) => (
            <li key={item.title}>
              <CompanyPhoto src={WHY_PHOTOS[i]!} sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 25vw" />
              <h3>{item.title}</h3>
              <p className="co-text">{item.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* 02 — the five steps, then the three ways to begin */}
      <section id="start" className="co-section co-fit co-tinted" aria-labelledby="start-title">
        <div className="co-head">
          <div>
            <Tag n={2}>{copy.routes.privateLabelHow.name}</Tag>
            <Heading id="start-title">{p.steps.title}</Heading>
          </div>
          <div className="co-head-side">
            <Button href={href("/private-label/how-it-works")} label={start.flowTitle} variant="ghost" />
          </div>
        </div>
        <ol className="co-flow pl-steps">
          {p.steps.items.map((step, i) => (
            <li key={step.title}>
              <span className="co-flow-n">{String(i + 1).padStart(2, "0")}</span>
              <h3>{step.title}</h3>
              <p className="co-text">{step.text}</p>
            </li>
          ))}
        </ol>
        <h3 className="pl-ways-title">{start.title}</h3>
        <ul className="pl-ways">
          <li>
            <PrefillLink prefill={{ artwork: "I want a quotation before preparing artwork" }}>
              <LineIcon name="terms" />
              <strong>{start.quoteTitle}</strong>
              <span>{start.quoteText}</span>
              <em>{t.common.requestQuote} <i aria-hidden="true">→</i></em>
            </PrefillLink>
          </li>
          <li>
            <PrefillLink prefill={{ artwork: "I already have artwork" }}>
              <LineIcon name="label" />
              <strong>{start.artTitle}</strong>
              <span>{start.artText}</span>
              <em>{start.artCta} <i aria-hidden="true">→</i></em>
            </PrefillLink>
          </li>
          <li>
            <a href={STUDIO_URL}>
              <LineIcon name="bottle" />
              <strong>{start.studioTitle}</strong>
              <span>{start.studioText}</span>
              <em>{copy.ui.openStudio} <i aria-hidden="true">→</i></em>
            </a>
          </li>
        </ul>
      </section>

      {/* 03 — the packs */}
      <section id="formats" className="co-section co-fit" aria-labelledby="formats-title">
        <div className="co-head">
          <div>
            <Tag n={3}>{p.formats.eyebrow}</Tag>
            <Heading id="formats-title">{p.formats.title}</Heading>
          </div>
          <div className="co-head-side">
            <Button href={href("/private-label/packaging")} label={copy.routes.privateLabelPackaging.name} variant="ghost" />
          </div>
        </div>
        <ul className="co-trace pl-packs">
          {p.formats.cards.map((card, i) => (
            <li key={card.title}>
              <CompanyPhoto src={PACK_PHOTOS[i]!} className="co-calm" sizes="(max-width: 900px) 100vw, 33vw" />
              <span className="co-oil-kicker">{card.kicker}</span>
              <h3>{card.title}</h3>
              <p className="co-text">{card.text}</p>
              <ul className="pl-sizes">
                {card.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      {/* 04 — the label, on a pack in 3D */}
      <section id="studio" className="co-section co-fit co-tinted" aria-labelledby="studio-title">
        <div className="home-studio">
          <div className="ux-feature-copy">
            <div>
              <Tag n={4}>{p.studio.eyebrow}</Tag>
              <Heading id="studio-title">{p.studio.title}</Heading>
              <p className="ux-lead">{p.studio.text}</p>
            </div>
            <ul className="home-ticks">
              {p.studio.points.slice(0, 4).map((point) => <li key={point}>{point}</li>)}
            </ul>
            <div>
              <div className="ux-actions">
                <Button href={STUDIO_URL} label={p.studio.button} />
                <Button href={href("/private-label/logo-preview")} label={linkName("/private-label/logo-preview", names).name} variant="ghost" />
              </div>
              <p className="s-note">{p.studio.account}</p>
            </div>
          </div>
          <StudioDemo l={copy.logoPreview} materials={copy.containerPlanner.materials} preview={EDITOR[locale as StudioLocale].preview} />
        </div>
      </section>

      {/* 05 — countries with a label template */}
      <section id="markets" className="co-section co-fit" aria-labelledby="markets-title">
        <div className="co-head">
          <div>
            <Tag n={5}>{copy.privateLabelMarkets.eyebrow}</Tag>
            <Heading id="markets-title">{copy.privateLabelMarkets.title}</Heading>
          </div>
          <p className="co-lead">{copy.privateLabelMarkets.lead}</p>
        </div>
        <dl className="pl-regions">
          {REGIONS.map((region) => {
            const inRegion = markets
              .filter((m) => m.region === region)
              .map((m) => ({ code: m.code, name: countryName(m.code, locale) }))
              .sort((a, b) => collator.compare(a.name, b.name));
            return (
              <div key={region}>
                <dt>
                  {copy.privateLabelMarkets.regions[region]} <span>{inRegion.length}</span>
                </dt>
                <dd>
                  {inRegion.map((m) => (
                    <Link key={m.code} href={href(`/private-label/markets/${marketSlug(m.code)}`)}>{m.name}</Link>
                  ))}
                </dd>
              </div>
            );
          })}
        </dl>
        <p className="pl-note">{start.note}</p>
      </section>

      {/* 06 — tools and guides */}
      {tools.length > 0 && (
        <section id="explore" className="co-section co-fit co-tinted" aria-labelledby="explore-title">
          <div className="co-head co-head-wide">
            <div>
              <Tag n={6}>{p.hero.eyebrow}</Tag>
              <Heading id="explore-title">{copy.logoPreview.eyebrow}</Heading>
            </div>
          </div>
          <ul className="pl-tools">
            {tools.map((path) => (
              <li key={path}>
                <Link href={href(path)}>
                  <strong>{linkName(path, names).name}</strong>
                  <span>{lines[path]}</span>
                  <i aria-hidden="true">→</i>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <QuoteSection source="contact" only="privateLabel" id="quote" n={7} tag={p.cta.quote} title={p.cta.title} text={p.cta.text}
        aside={
          <div className="home-buy home-buy-short">
            <h3>{start.flowTitle}</h3>
            <ol>
              {start.flow.map((step) => <li key={step}><strong>{step}</strong></li>)}
            </ol>
            <p>
              <a href={`mailto:${site.email}`} dir="ltr">{site.email}</a>
              <a href={site.phoneHref} dir="ltr">{site.phoneDisplay}</a>
              <Link href={href("/book-a-call")}>{copy.routes.bookCall.name}</Link>
            </p>
          </div>
        }
      />
    </UxPage>
  );
}
