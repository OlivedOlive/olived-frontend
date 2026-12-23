import type { ReactNode } from "react";
import { Heading, Tag } from "@/components/site/ui";

/** A numbered section of an information page, with its label and title. */
export function InfoSection({ id, n, eyebrow, title, lead, tinted = false, children }: {
  id: string; n: number; eyebrow: string; title: string; lead?: string; tinted?: boolean; children: ReactNode;
}) {
  return (
    <section id={id} className={`co-section co-fit${tinted ? " co-tinted" : ""}`} aria-labelledby={`${id}-title`}>
      <div className="co-head">
        <div>
          <Tag n={n}>{eyebrow}</Tag>
          <Heading id={`${id}-title`}>{title}</Heading>
        </div>
        {lead && (
          <div className="co-head-side">
            <p className="co-lead">{lead}</p>
          </div>
        )}
      </div>
      {children}
    </section>
  );
}

/** Short advice, numbered. */
export function Tips({ items }: { items: readonly string[] }) {
  return (
    <ol className="co-checks co-tips">
      {items.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ol>
  );
}

/** Short points, one box each. */
export function FactPoints({ items }: { items: readonly string[] }) {
  return (
    <ul className="fact-points">
      {items.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  );
}

/** Cards with a title and a text, numbered when they are steps; `source` links each to its official page. */
export function FactCards({ items, numbered = false }: { items: readonly { title: string; text: string; source?: { name: string; url: string } }[]; numbered?: boolean }) {
  return (
    <ul className="fact-cards" data-numbered={numbered}>
      {items.map((x) => (
        <li key={x.title}>
          <h3>{x.title}</h3>
          <p>{x.text}</p>
          {x.source && <SourceLink {...x.source} />}
        </li>
      ))}
    </ul>
  );
}

function SourceLink({ name, url }: { name: string; url: string }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer">{name} <i aria-hidden="true">↗</i></a>
  );
}

export function Sources({ items }: { items: readonly { name: string; url: string }[] }) {
  return (
    <ul className="cmp-sources">
      {items.map((s) => (
        <li key={s.url}><SourceLink {...s} /></li>
      ))}
    </ul>
  );
}
