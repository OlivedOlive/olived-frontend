/**
 * The building blocks of the section pages. Every section page is made of these, so the whole
 * site shares one rhythm: intro, sections, facts, cards, steps, tables, questions, call to action.
 * Styles: src/styles/site.css (classes prefixed "s-").
 */
import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";
import { CountUp } from "./CountUp";
import { Button, Heading, Tiles, type Tile } from "./ui";

/** **bold** in copy -> <strong>. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return <>{parts.map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))}</>;
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export type Action = { href: string; label: string; external?: boolean };

export function Actions({ primary, secondary, light }: { primary?: Action; secondary?: Action; light?: boolean }) {
  return (
    <div className="ux-actions">
      {primary && <Button {...primary} variant={light ? "light" : "dark"} />}
      {secondary && <Button {...secondary} variant={light ? "ghost-light" : "ghost"} />}
    </div>
  );
}

/** A section of a page: a small label, the heading and, beside it, the lead; then the content. */
export function Section({
  id,
  eyebrow,
  title,
  lead,
  tone = "plain",
  children,
}: {
  id?: string;
  eyebrow?: string;
  title?: string;
  lead?: ReactNode;
  tone?: "plain" | "cream" | "dark";
  children: ReactNode;
}) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section id={id} className={`ux-band ${tone === "plain" ? "ux-base" : tone === "dark" ? "ux-dark" : "ux-alt"}`} aria-labelledby={title ? headingId : undefined}>
      <div className="ux-wrap">
        {(eyebrow || title || lead) && (
          <div className="ux-head">
            <div className="ux-head-main">
              {eyebrow && <p className="ux-eyebrow">{eyebrow}</p>}
              {title && <Heading id={headingId}>{title}</Heading>}
            </div>
            {lead && (
              <div className="ux-head-side">
                <p className="ux-lead">{lead}</p>
              </div>
            )}
          </div>
        )}
        <div className="ux-body">{children}</div>
      </div>
    </section>
  );
}

export function Facts({ items }: { items: { value: string; label: string }[] }) {
  return (
    <dl className="s-facts">
      {items.map((f, i) => (
        <div key={f.label}>
          <dt>{f.label}</dt>
          <dd>
            <CountUp value={f.value} index={i} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

export type Card = Tile;

/** Cards are the design system's tiles: one look for every card on the site. */
export function Cards({ items, columns = 3, numbered }: { items: Card[]; columns?: 2 | 3 | 4; numbered?: boolean }) {
  return <Tiles items={items} columns={columns} numbered={numbered} />;
}

export function Steps({ items }: { items: { title: string; text: string; fact?: string; /** A short word above the title. */ kicker?: string }[] }) {
  return (
    <ol className="s-steps">
      {items.map((s, i) => (
        <li key={s.title}>
          <span className="s-step-n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
          <div>
            {s.kicker && <p className="s-step-kicker">{s.kicker}</p>}
            <h3>{s.title}{s.fact && <span className="s-step-fact">{s.fact}</span>}</h3>
            <p>{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function Table({ caption, head, rows, note }: { caption: string; head: string[]; rows: ReactNode[][]; note?: string }) {
  // The roles are written out: phones show the rows as lists, and a browser then forgets it is a table.
  return (
    <figure className="s-table">
      <div className="s-table-scroll" tabIndex={0} role="region" aria-label={caption}>
        <table role="table">
          <caption>{caption}</caption>
          <thead role="rowgroup">
            <tr role="row">{head.map((h, i) => <th key={i} scope="col" role="columnheader">{h}</th>)}</tr>
          </thead>
          <tbody role="rowgroup">
            {rows.map((row, i) => (
              <tr key={i} role="row">
                {row.map((cell, j) => (j === 0 ? <th key={j} scope="row" role="rowheader">{cell}</th> : <td key={j} role="cell" data-head={head[j]}>{cell}</td>))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {note && <figcaption>{note}</figcaption>}
    </figure>
  );
}

/** Questions and answers, as native disclosure widgets, with their FAQPage structured data. */
/** Questions and answers: folded one under the other, or all open in a grid of two columns. */
export function Faq({ items, layout = "list" }: { items: { q: string; a: string }[]; layout?: "list" | "grid" }) {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
        }}
      />
      {layout === "grid" ? (
        <dl className="co-faq">
          {items.map((i) => (
            <div key={i.q}>
              <dt>{i.q}</dt>
              <dd>{i.a}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <div className="s-faq">
          {items.map((i) => (
            <details key={i.q}>
              <summary>{i.q}</summary>
              <p>{i.a}</p>
            </details>
          ))}
        </div>
      )}
    </>
  );
}

export function Split({ media, children, reverse }: { media: ReactNode; children: ReactNode; reverse?: boolean }) {
  return (
    <div className={reverse ? "s-split s-split-reverse" : "s-split"}>
      <div className="s-split-copy">{children}</div>
      <div className="s-split-media">{media}</div>
    </div>
  );
}

export function Photo({ src, alt, priority }: { src: StaticImageData; alt: string; priority?: boolean }) {
  return (
    <div className="s-photo">
      <Image src={src} alt={alt} sizes="(max-width: 900px) 100vw, 50vw" placeholder="blur" {...(priority ? { loading: "eager" as const, fetchPriority: "high" as const } : {})} />
    </div>
  );
}

export function Ticks({ items }: { items: string[] }) {
  return (
    <ul className="s-ticks">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  );
}
