/**
 * The site's design system, used by every page (the home page, the seven main pages and every page
 * below them): luxury minimal. An off-white page, very large thin serif headings, a lot of empty
 * space, hairlines instead of boxes, a few large photos, quiet rectangular buttons and slow motion
 * (UxEffects). Styles: src/styles/site.css ("ux-").
 */
import Image, { type StaticImageData } from "next/image";
import { Cinzel } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { rich } from "@/i18n/rich";
import { UxEffects } from "./UxEffects";

// The first letter of each word of a title, when asked for: engraved Roman capitals.
const initialFace = Cinzel({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

/** A line with the first letter of each word in its own span, to style it. */
function withInitials(line: string) {
  return line.split(/(\s+)/).map((word, i) => {
    if (!word.trim()) return word;
    const [first = "", ...rest] = Array.from(word);
    return (
      <span key={i}>
        <span className={`ux-initial ${initialFace.className}`}>{first}</span>
        {rest.join("")}
      </span>
    );
  });
}

const pad = (n: number) => String(n).padStart(2, "0");

/** The page frame, with the design's motion. */
export function UxPage({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`ux${className ? ` ${className}` : ""}`}>
      {children}
      <UxEffects />
    </div>
  );
}

export type Btn = { href: string; label: string; external?: boolean };

const buttonClass = {
  dark: "ux-button ux-button-primary",
  light: "ux-button ux-button-light",
  ghost: "ux-button ux-button-secondary",
  "ghost-light": "ux-button ux-button-outline-light",
} as const;

/**
 * A button. Studio and external links are plain anchors: the Studio is its own part of the site,
 * outside the localized app.
 */
export function Button({
  href,
  label,
  external,
  variant = "dark",
}: Btn & { variant?: keyof typeof buttonClass }) {
  const className = buttonClass[variant];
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

/** The small label above a heading, with the section's number when it has one. */
export function Tag({
  n,
  children,
}: {
  n?: number;
  children: ReactNode;
  light?: boolean;
}) {
  return (
    <p className="ux-eyebrow">
      {n !== undefined && <span className="ux-eyebrow-n">{pad(n)}</span>}
      <span>{children}</span>
    </p>
  );
}

/** A heading; one line per entry or per newline, with the dictionary's *italic*. */
export function Heading({
  as: As = "h2",
  children,
  id,
  initials,
}: {
  as?: "h1" | "h2";
  children: string | string[];
  id?: string;
  soft?: boolean;
  /** Style the first letter of each word. */
  initials?: boolean;
}) {
  const lines = Array.isArray(children) ? children : children.split("\n");
  return (
    <As id={id} className="ux-heading">
      {lines.map((line, i) => (
        <span key={line}>
          {i > 0 && " "}
          {initials ? withInitials(line) : rich(line)}
        </span>
      ))}
    </As>
  );
}

export type HeroStat = { value: string; label: string };

/**
 * The opening of every page. With a photo: the label and a very large title, the summary and
 * actions beside each other, then the photo from edge to edge. With a product (bottle, label,
 * screenshot): the words on one side and the product on its own panel on the other, as tall as the
 * screen. The key figures follow, between hairlines.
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
  aside,
  initials,
}: {
  image?: StaticImageData;
  /** A product shown on its own (bottle, screenshot) instead of a photo. */
  visual?: ReactNode;
  /** Tint of the product panel (e.g. "ld-stage-sun"). */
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
  /** Style the first letter of each word of the title. */
  initials?: boolean;
}) {
  const buttons = actions.length > 0 && (
    <div className="ux-actions">
      {actions.map((a, i) => (
        <Button
          key={a.href + a.label}
          {...a}
          variant={i === 0 && !a.ghost ? "dark" : "ghost"}
        />
      ))}
    </div>
  );
  const figures = stats.length > 0 && (
    <div className="ux-wrap">
      <Figures items={stats} />
    </div>
  );

  if (visual) {
    return (
      <header className="ux-hero ux-hero-product">
        <div className="ux-wrap ux-hero-split">
          <div className="ux-hero-copy">
            {crumbs}
            <Tag>{tag}</Tag>
            <Heading as="h1" initials={initials}>
              {title}
            </Heading>
            <p className="ux-hero-lead">{lead}</p>
            {buttons}
            {aside}
          </div>
          <div className={`ux-hero-visual${stage ? ` ${stage}` : ""}`}>
            {visual}
          </div>
        </div>
        {figures}
      </header>
    );
  }

  return (
    <header className="ux-hero ux-hero-photo">
      <div className="ux-wrap">
        {crumbs}
        <div className="ux-hero-head">
          <Tag>{tag}</Tag>
          <Heading as="h1" initials={initials}>
            {title}
          </Heading>
        </div>
        <div className="ux-hero-sub">
          <p className="ux-hero-lead">{lead}</p>
          <div>
            {buttons}
            {aside}
          </div>
        </div>
      </div>
      {image && (
        <div className="ux-hero-frame">
          <div className="ux-hero-media">
            <Image
              src={image}
              alt=""
              fill
              priority
              sizes="100vw"
              placeholder="blur"
              className="ux-parallax"
            />
          </div>
        </div>
      )}
      {figures}
    </header>
  );
}

/** A section: number and label, a large heading and, beside it, a lead or actions; then the content. */
export function Band({
  id,
  n,
  tag,
  title,
  lead,
  side,
  tone = "base",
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
  const toneClass =
    tone === "dark" ? "ux-dark" : tone === "card" ? "ux-alt" : "ux-base";
  return (
    <section
      id={id}
      className={`ux-band ${toneClass}`}
      aria-labelledby={title ? headingId : undefined}
    >
      <div className="ux-wrap">
        {(tag || title) && (
          <div className="ux-head">
            <div className="ux-head-main">
              {tag && <Tag n={n}>{tag}</Tag>}
              {title && <Heading id={headingId}>{title}</Heading>}
            </div>
            {(lead || side) && (
              <div className="ux-head-side">
                {lead && <p className="ux-lead">{lead}</p>}
                {side}
              </div>
            )}
          </div>
        )}
        <div className="ux-content">{children}</div>
      </div>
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
  /** A product on a tinted panel (e.g. a bottle) instead of a photo. */
  visual?: ReactNode;
  stage?: string;
  items?: string[];
  external?: boolean;
};

/** Every card of the site: a picture and the words beneath it, or, without a picture, words under a hairline. */
export function Tiles({
  items,
  columns = 3,
  numbered,
}: {
  items: Tile[];
  columns?: 2 | 3 | 4;
  feature?: boolean;
  numbered?: boolean;
  rail?: boolean;
}) {
  return (
    <ul className={`ux-tiles ux-cols-${columns}`}>
      {items.map((tile, i) => {
        const media = tile.image ? (
          <div className="ux-tile-media">
            <Image
              src={tile.image}
              alt={tile.imageAlt ?? ""}
              fill
              sizes="(max-width: 900px) 100vw, 33vw"
              placeholder="blur"
            />
          </div>
        ) : tile.visual ? (
          <div className={`ux-tile-media ux-tile-stage ${tile.stage ?? ""}`}>
            {tile.visual}
          </div>
        ) : null;
        const body = (
          <>
            {media}
            <div className="ux-tile-body">
              {(numbered || tile.kicker) && (
                <p className="ux-tile-top">
                  {numbered && <span className="ux-tile-n">{pad(i + 1)}</span>}
                  {tile.kicker && (
                    <span className="ux-tile-kicker">{tile.kicker}</span>
                  )}
                </p>
              )}
              <h3>{tile.title}</h3>
              {tile.text && <p className="ux-tile-text">{tile.text}</p>}
              {tile.items && (
                <ul className="ux-ticks">
                  {tile.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
              {tile.href && (
                <span className="ux-tile-go" aria-hidden="true">
                  <span />→
                </span>
              )}
            </div>
          </>
        );
        return (
          <li
            key={tile.title}
            className={`ux-tile${tile.href ? " ux-tile-link" : ""}${media ? "" : " ux-tile-plain"}`}
          >
            {tile.href ? (
              tile.external || tile.href.startsWith("/studio") ? (
                <a
                  href={tile.href}
                  {...(tile.external
                    ? { target: "_blank", rel: "noopener" }
                    : {})}
                >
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

/** Key figures between hairlines; numbers count up when first seen. */
export function Figures({ items }: { items: HeroStat[]; light?: boolean }) {
  return (
    <dl className="ux-figures">
      {items.map((s) => (
        <div key={s.label}>
          <dt>{s.label}</dt>
          <dd>{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A rounded photo on one side; label, heading, text, points and actions on the other, on the sand colour. */
export function PhotoBand({
  id,
  image,
  n,
  tag,
  title,
  text,
  cards = [],
  actions = [],
}: {
  id?: string;
  image: StaticImageData;
  n?: number;
  tag: string;
  title: string;
  text?: string;
  cards?: { title: string; text: string; kicker?: string }[];
  actions?: Btn[];
}) {
  return (
    <section id={id} className="ux-photo-wrap scroll-mt-[100px]">
      <div className="ux-photo">
        <div className="ux-photo-media">
          <Image
            src={image}
            alt=""
            fill
            sizes="(max-width: 900px) 100vw, 50vw"
            placeholder="blur"
            className="ux-parallax"
          />
        </div>
        <div className="ux-photo-copy">
          <Tag n={n}>{tag}</Tag>
          <Heading>{title}</Heading>
          {text && <p className="ux-lead">{text}</p>}
          {cards.length > 0 && (
            <dl className="ux-points">
              {cards.map((c) => (
                <div key={c.title}>
                  <dt>
                    {c.kicker && <span className="ux-count">{c.kicker}</span>}
                    {c.title}
                  </dt>
                  <dd>{c.text}</dd>
                </div>
              ))}
            </dl>
          )}
          {actions.length > 0 && (
            <div className="ux-actions">
              {actions.map((a, i) => (
                <Button
                  key={a.href + a.label}
                  {...a}
                  variant={i === 0 ? "dark" : "ghost"}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** A quiet line of names that slides by on its own (certifications, laboratories). */
export function Marquee({ label, items }: { label: string; items: string[] }) {
  const row = (hidden?: boolean) => (
    <ul aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
  return (
    <section className="ux-marquee" aria-label={label}>
      <div className="ux-wrap">
        <p className="ux-marquee-label">{label}</p>
      </div>
      <div className="ux-marquee-window" dir="ltr">
        <div className="ux-marquee-track">
          {row()}
          {row(true)}
        </div>
      </div>
    </section>
  );
}

/** The close of every page, on deep ink: a large heading, a line of text, actions and, when there is one, the form. */
export function Closing({
  n,
  tag,
  title,
  text,
  actions = [],
  children,
  id,
}: {
  /** Optional label above the heading, with its number (e.g. "10 — The next chapter"). */
  n?: number;
  tag?: string;
  image?: StaticImageData;
  title: string;
  text: string;
  actions?: Btn[];
  children?: ReactNode;
  id?: string;
}) {
  const headingId = `${id ?? "closing"}-title`;
  return (
    <section
      className="ux-cta scroll-mt-[100px]"
      id={id}
      aria-labelledby={headingId}
    >
      <div
        className={`ux-wrap ux-cta-inner ${children ? "ux-cta-grid" : "ux-cta-row"}`}
      >
        <div>
          {tag && <Tag n={n}>{tag}</Tag>}
          <Heading id={headingId}>{title}</Heading>
          <p className="ux-cta-text">{text}</p>
          {actions.length > 0 && (
            <div className="ux-actions">
              {actions.map((a, i) => (
                <Button
                  key={a.href + a.label}
                  {...a}
                  variant={i === 0 ? "light" : "ghost-light"}
                />
              ))}
            </div>
          )}
        </div>
        {children && <div className="ux-cta-form">{children}</div>}
      </div>
    </section>
  );
}
