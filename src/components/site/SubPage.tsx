import type { StaticImageData } from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import groves from "@/assets/images/groves-harvest.jpg";
import { coverOf } from "@/content/covers";
import { localizeHref } from "@/i18n/config";
import type { PageContext } from "@/lib/page-context";
import { routeName } from "@/lib/route-names";
import { childrenOf, routeAt, trail } from "@/lib/routes";
import { site } from "@/lib/site";
import { listedPages } from "@/lib/site-pages";
import { JsonLd, type Action } from "./blocks";
import { CompanyPhoto } from "./CompanyPhoto";
import { OtherPages } from "./OtherPages";
import { Band, Button, Closing, Heading, Hero, Tag, UxPage, type HeroStat } from "./ui";

type Cta = { title: string; text: string; primary: Action; secondary?: Action };

/**
 * The frame of every page below the main menu, in the site's design system:
 * a photo hero with the page path and the page's one heading, the content, the
 * other pages of the section as small cards, and a closing call to action on a photo.
 * Also writes the page's structured data (WebPage + BreadcrumbList), so search engines and AI
 * assistants read the same structure the visitor sees.
 */
export async function SubPage({
  path,
  ctx,
  eyebrow,
  title,
  lead,
  actions,
  image,
  visual,
  stage,
  stats,
  scene = false,
  cta,
  children,
  structuredData = [],
}: {
  path: string;
  ctx: PageContext;
  eyebrow: string;
  title: string;
  lead: string;
  actions?: { primary?: Action; secondary?: Action };
  /** The hero photo; the page's cover (content/covers.ts) when omitted. */
  image?: StaticImageData;
  /** A product shown on a stage instead of a photo (bottle, screenshot). */
  visual?: ReactNode;
  stage?: string;
  stats?: HeroStat[];
  /** The Company pages: the words stand on the photo, and the section's other page closes as a wide band. */
  scene?: boolean;
  cta: Cta;
  children: ReactNode;
  structuredData?: object[];
}) {
  const { copy, names, href } = ctx;
  const route = routeAt(path);
  const crumbs = trail(path);
  const parent = route?.parent ? routeAt(route.parent) : undefined;
  const listed = await listedPages();
  const siblings = parent ? childrenOf(parent.path).filter((r) => r.path !== path && listed(r.path)) : [];
  const cover = image ?? coverOf(path);
  const closingImage = parent && coverOf(parent.path) !== cover ? coverOf(parent.path) : groves;

  return (
    <UxPage className={scene ? "ux-company co-sub" : undefined}>
      <PageLd path={path} ctx={ctx} title={title} lead={lead} image={visual ? undefined : cover} structuredData={structuredData} />

      <Hero
        image={visual ? undefined : cover}
        scene={scene}
        visual={visual}
        stage={stage}
        tag={eyebrow}
        title={title}
        lead={lead}
        stats={stats}
        actions={[
          ...(actions?.primary ? [actions.primary] : []),
          ...(actions?.secondary ? [{ ...actions.secondary, ghost: true }] : []),
        ]}
        crumbs={
          <nav className="ux-crumbs" aria-label={copy.ui.breadcrumb}>
            <ol>
              {crumbs.map((r, i) => {
                const name = r.path === "/" ? copy.ui.home : routeName(r, names).name;
                return (
                  <li key={r.path}>
                    {i < crumbs.length - 1 ? <Link href={href(r.path)}>{name}</Link> : <span aria-current="page">{name}</span>}
                  </li>
                );
              })}
            </ol>
          </nav>
        }
      />

      {children}

      {/* More than one other page (Quality): photo cards in one row. */}
      {scene && siblings.length > 1 && (
        <section className="co-section co-tinted co-others" aria-labelledby="others-title">
          <div className="co-head">
            <div>
              <Tag>{parent ? routeName(parent, names).name : copy.ui.inThisSection}</Tag>
              <Heading id="others-title">{copy.ui.inThisSection}</Heading>
            </div>
            {parent && (
              <div className="co-head-side">
                <Button href={href(parent.path)} label={routeName(parent, names).name} variant="ghost" />
              </div>
            )}
          </div>
          <ul className="co-trace co-links">
            {siblings.map((r) => (
              <li key={r.path}>
                <Link href={href(r.path)}>
                  <CompanyPhoto src={coverOf(r.path)} sizes="(max-width: 900px) 100vw, 24vw" />
                  <h3>
                    {routeName(r, names).name} <i aria-hidden="true">→</i>
                  </h3>
                  <p className="co-text">{routeName(r, names).description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {scene &&
        siblings.length === 1 &&
        siblings.map((r) => (
          <section key={r.path} className="co-section co-next">
            <CompanyPhoto src={coverOf(r.path)} sizes="(max-width: 900px) 100vw, 50vw" />
            <div>
              <Tag>{copy.ui.inThisSection}</Tag>
              <Heading>{routeName(r, names).name}</Heading>
              <p className="co-lead">{routeName(r, names).description}</p>
              <div className="ux-actions">
                <Button href={href(r.path)} label={routeName(r, names).name} />
                {parent && <Button href={href(parent.path)} label={routeName(parent, names).name} variant="ghost" />}
              </div>
            </div>
          </section>
        ))}

      {!scene && parent && siblings.length > 0 && (
        <Band
          id="related"
          tag={routeName(parent, names).name}
          title={copy.ui.inThisSection}
          side={
            <Link href={href(parent.path)} className="ux-textlink">
              {copy.ui.overview} →
            </Link>
          }
        >
          <OtherPages routes={siblings} ctx={ctx} />
        </Band>
      )}

      <Closing
        image={closingImage}
        title={cta.title}
        text={cta.text}
        actions={[cta.primary, ...(cta.secondary ? [cta.secondary] : [])]}
      />
    </UxPage>
  );
}

/** The page's structured data: WebPage + BreadcrumbList, then the page's own items. */
export function PageLd({ path, ctx, title, lead, image, structuredData = [] }: {
  path: string;
  ctx: PageContext;
  title: string;
  lead: string;
  image?: StaticImageData;
  structuredData?: object[];
}) {
  const { locale, copy, names } = ctx;
  const crumbs = trail(path);
  const url = (p: string) => `${site.url}${localizeHref(locale, p)}`;
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebPage",
            "@id": `${url(path)}#webpage`,
            url: url(path),
            name: title,
            description: lead,
            inLanguage: locale,
            isPartOf: { "@id": `${site.url}/#website` },
            about: { "@id": `${site.url}/#organization` },
            breadcrumb: { "@id": `${url(path)}#breadcrumb` },
            ...(image ? { primaryImageOfPage: `${site.url}${image.src}` } : {}),
          },
          {
            "@type": "BreadcrumbList",
            "@id": `${url(path)}#breadcrumb`,
            itemListElement: crumbs.map((r, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: r.path === "/" ? copy.ui.home : routeName(r, names).name,
              item: url(r.path),
            })),
          },
          ...structuredData,
        ],
      }}
    />
  );
}
