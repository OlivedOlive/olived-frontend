/**
 * The site's design system, one level above the blocks: the page shell, the photo hero, the
 * tiles and the closing panel. Every page (the seven main pages and every page
 * below them) is assembled from these, in the home page's visual language (landing.css tokens,
 * scoped to .ld), so the whole site reads as one piece. Styles: src/styles/site.css ("ux-").
 */
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { LandingEffects } from "@/components/landing/LandingEffects";
import { rich } from "@/i18n/rich";

/** The page frame: the landing tokens and the scroll reveals, for one page. */
export function UxPage({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={`ld ux${className ? ` ${className}` : ""}`}>
      <LandingEffects />
      {children}
    </div>
  );
}

export type Btn = { href: string; label: string; external?: boolean };

/**
 * The two-part button of the home page (label box + arrow box). Studio and external links are
 * plain anchors: the Studio is its own part of the site, outside the localized app.
 */
export function Button({ href, label, external, variant = "dark" }: Btn & { variant?: "dark" | "light" | "ghost" | "ghost-light" }) {
  const className = `ld-btn ux-btn-${variant}`;
  const content = (
    <>
      <span>{label}</span>
      <i aria-hidden="true">→</i>
    </>
  );
  if (external) {
    return (
      <a href={href} className={className} target="_blank" rel="noopener">
        {content}
      </a>
    );
  }
  return href.startsWith("#") || href.startsWith("/studio") ? (
    <a href={href} className={className}>
      {content}
    </a>
  ) : (
    <Link href={href} className={className}>
      {content}
    </Link>
  );
}

/** The number chip + label that opens a section, as on the home page. */
export function Tag({ n, children, light }: { n?: number; children: ReactNode; light?: boolean }) {
  return (
    <p className={light ? "ld-tag ld-tag-light" : "ld-tag"} data-rv>
      {n !== undefined && <span>{String(n).padStart(2, "0")}</span>}
      <span>{children}</span>
    </p>
  );
}

/** A heading that slides up from a mask (LandingEffects), one line per entry or per newline; *italic* as in the dictionary. */
export function Heading({ as: As = "h2", children, id, soft }: { as?: "h1" | "h2"; children: string | string[]; id?: string; soft?: boolean }) {
  const lines = Array.isArray(children) ? children : children.split("\n");
  return (
    <As id={id} className={soft ? "ld-lines ld-lines-soft" : "ld-lines"}>
      {lines.map((line) => (
        <span className="ld-line" key={line}>
          <span>{rich(line)}</span>
        </span>
      ))}
    </As>
  );
}

export type HeroStat = { value: string; label: string };

/**
 * The opening of every page: a full-bleed photo (or a dark stage around a product visual), the
 * page's one h1, its summary, actions and, at the foot, up to four figures on glass.
 */
export function Hero({
  image,
  visual,
  stage,
  crumbs,
  tag,
  title,
  lead,
  actions = [],
  stats = [],
  size = "page",
  aside,
}: {
  image?: StaticImageData;
  /** A product shown on its own (bottle, screenshot) instead of a full-bleed photo. */
  visual?: ReactNode;
  /** Background of the visual's stage (e.g. "ld-stage-sun"); dark forest when omitted. */
  stage?: string;
  crumbs?: ReactNode;
  tag: string;
  title: string;
  lead: string;
  actions?: (Btn & { ghost?: boolean })[];
  stats?: HeroStat[];
  size?: "main" | "page";
  /** Extra content under the actions (e.g. certification logos). */
  aside?: ReactNode;
}) {
  return (
    <header className={`ux-hero ux-hero-${size}${image ? " ux-hero-photo" : " ux-hero-stage"}${stage ? ` ${stage}` : ""}`}>
      {image && (
        <Image src={image} alt="" fill priority sizes="100vw" placeholder="blur" className="ux-hero-img" data-parallax />
      )}
      <div className="ux-hero-in">
        {crumbs}
        <div className={visual ? "ux-hero-grid" : undefined}>
          <div className="ux-hero-copy" data-rv-group>
            <Tag light={!!image || !stage}>{tag}</Tag>
            <Heading as="h1">{title}</Heading>
            <p className="ux-hero-lead" data-rv>
              {lead}
            </p>
            {actions.length > 0 && (
              <div className="ux-actions" data-rv>
                {actions.map((a, i) => (
                  <Button
                    key={a.href + a.label}
                    {...a}
                    variant={image || !stage ? (i === 0 && !a.ghost ? "light" : "ghost-light") : i === 0 && !a.ghost ? "dark" : "ghost"}
                  />
                ))}
              </div>
            )}
            {aside && <div data-rv>{aside}</div>}
          </div>
          {visual && (
            <div className="ux-hero-visual" data-rv>
              {visual}
            </div>
          )}
        </div>
        {stats.length > 0 && (
          <dl className="ux-hero-stats" data-rv-group>
            {stats.map((s) => (
              <div key={s.label} data-rv>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </header>
  );
}

/** A section with the home page's head: number + label, a large heading, and a lead or actions beside it. */
export function Band({
  id,
  n,
  tag,
  title,
  lead,
  side,
  tone = "base",
  wide,
  children,
}: {
  id?: string;
  n?: number;
  tag?: string;
  title?: string | string[];
  lead?: ReactNode;
  side?: ReactNode;
  tone?: "base" | "card" | "dark";
  wide?: boolean;
  children?: ReactNode;
}) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section id={id} className={`ux-band ux-${tone}${wide ? " ux-wide" : ""}`} aria-labelledby={title ? headingId : undefined}>
      {(tag || title) && (
        <div className="ux-head" data-rv-group>
          <div className="ux-head-main">
            {tag && (
              <Tag n={n} light={tone === "dark"}>
                {tag}
              </Tag>
            )}
            {title && (
              <Heading id={headingId} soft={Array.isArray(title)}>
                {title}
              </Heading>
            )}
          </div>
          {(lead || side) && (
            <div className="ux-head-side" data-rv>
              {lead && <p className="ux-lead">{lead}</p>}
              {side}
            </div>
          )}
        </div>
      )}
      {children}
    </section>
  );
}

export type Tile = {
  href?: string;
  title: string;
  text?: string;
  kicker?: string;
  image?: StaticImageData;
  imageAlt?: string;
  /** A product on a coloured stage (e.g. a bottle) instead of a photo. */
  visual?: ReactNode;
  stage?: string;
  items?: string[];
  external?: boolean;
};

/** Tiles: the site's cards. With images they become a photo grid; the first can be featured (wide). */
export function Tiles({ items, columns = 3, feature, numbered, rail }: { items: Tile[]; columns?: 2 | 3 | 4; feature?: boolean; numbered?: boolean; /** One scrolling row instead of a grid. */ rail?: boolean }) {
  return (
    <ul className={`ux-tiles ux-cols-${columns}${feature ? " ux-tiles-feature" : ""}${rail ? " ux-tiles-rail" : ""}`} data-rv-group>
      {items.map((tile, i) => {
        const media = tile.image ? (
          <div className="ux-tile-media">
            <Image src={tile.image} alt={tile.imageAlt ?? ""} fill sizes={feature && i === 0 ? "(max-width: 900px) 100vw, 66vw" : "(max-width: 900px) 100vw, 33vw"} placeholder="blur" />
          </div>
        ) : tile.visual ? (
          <div className={`ux-tile-media ux-tile-stage ${tile.stage ?? ""}`}>{tile.visual}</div>
        ) : null;
        const body = (
          <>
            {media}
            <div className="ux-tile-body">
              <div className="ux-tile-top">
                {numbered && <span className="ux-tile-n">{String(i + 1).padStart(2, "0")}</span>}
                {tile.kicker && <span className="ux-tile-kicker">{tile.kicker}</span>}
              </div>
              <h3>{tile.title}</h3>
              {tile.text && <p>{tile.text}</p>}
              {tile.items && (
                <ul className="ux-ticks">
                  {tile.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
              {tile.href && (
                <span className="ux-tile-go" aria-hidden="true">
                  →
                </span>
              )}
            </div>
          </>
        );
        const className = `ux-tile${tile.href ? " ux-tile-link" : ""}${media ? " ux-tile-has-media" : ""}`;
        return (
          <li key={tile.title} className={className} data-rv>
            {tile.href ? (
              tile.external || tile.href.startsWith("/studio") ? (
                <a href={tile.href} {...(tile.external ? { target: "_blank", rel: "noopener" } : {})}>
                  {body}
                </a>
              ) : (
                <Link href={tile.href}>{body}</Link>
              )
            ) : (
              body
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Large figures in a row (the home page's stat style). */
export function Figures({ items, light }: { items: HeroStat[]; light?: boolean }) {
  return (
    <dl className={light ? "ux-figures ux-figures-light" : "ux-figures"} data-rv-group>
      {items.map((s) => (
        <div key={s.label} data-rv>
          <dt>{s.label}</dt>
          <dd>{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Glass cards over a full-bleed photo (the home page's "advantage" section). */
export function PhotoBand({
  image,
  n,
  tag,
  title,
  text,
  cards = [],
  actions = [],
}: {
  image: StaticImageData;
  n?: number;
  tag: string;
  title: string;
  text?: string;
  cards?: { title: string; text: string; kicker?: string }[];
  actions?: Btn[];
}) {
  return (
    <section className="ux-photoband ld-photo">
      <Image src={image} alt="" fill sizes="100vw" placeholder="blur" data-parallax />
      <div className="ux-photoband-top" data-rv-group>
        <Tag n={n} light>
          {tag}
        </Tag>
        <Heading>{title}</Heading>
        {text && (
          <p className="ux-photoband-text" data-rv>
            {text}
          </p>
        )}
        {actions.length > 0 && (
          <div className="ux-actions" data-rv>
            {actions.map((a, i) => (
              <Button key={a.href + a.label} {...a} variant={i === 0 ? "light" : "ghost-light"} />
            ))}
          </div>
        )}
      </div>
      {cards.length > 0 && (
        <div className="ux-glass-row" data-rv-group>
          {cards.map((c) => (
            <div className="ld-glass ux-glass" key={c.title} data-rv>
              {c.kicker && <span className="ux-glass-kicker">{c.kicker}</span>}
              <h3>{c.title}</h3>
              <p>{c.text}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/** The close of every page: a photo with a dark panel holding the call to action (and optionally the form). */
export function Closing({
  image,
  title,
  text,
  actions = [],
  children,
  id,
}: {
  image: StaticImageData;
  title: string;
  text: string;
  actions?: Btn[];
  children?: ReactNode;
  id?: string;
}) {
  const headingId = `${id ?? "closing"}-title`;
  return (
    <section className="ld-start ld-photo ux-closing scroll-mt-[100px]" id={id} aria-labelledby={headingId}>
      <Image src={image} alt="" fill sizes="100vw" placeholder="blur" data-parallax />
      <div className="ld-start-panel" data-rv-group>
        <Heading id={headingId}>{title}</Heading>
        <p className="ld-start-text" data-rv>
          {text}
        </p>
        {actions.length > 0 && (
          <div className="ux-actions" data-rv>
            {actions.map((a, i) => (
              <Button key={a.href + a.label} {...a} variant={i === 0 ? "light" : "ghost-light"} />
            ))}
          </div>
        )}
        {children && <div data-rv>{children}</div>}
      </div>
    </section>
  );
}
