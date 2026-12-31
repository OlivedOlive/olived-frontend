import { useState } from "react";
import { fill, type SiteCopy } from "@/content/copy";

const SHORT = 4;

/** A line written by a guide or a tool: "1. …", "- …", "Name: value", or a title between them. */
function readLine(line: string) {
  const [, number, dash, rest = line] = /^(?:(\d+)\.|(-)) (.*)$/.exec(line) ?? [];
  const at = number ? -1 : rest.indexOf(": ");
  return { number, dot: Boolean(dash), name: at > 0 ? rest.slice(0, at) : "", text: at > 0 ? rest.slice(at + 2) : rest };
}

/** What a guide or a tool puts in the request, to read and to remove. The buyer's own words stay in their own field. */
export function RequestCard({ title, text, t, onRemove }: { title: string; text: string; t: SiteCopy["quote"]["card"]; onRemove: () => void }) {
  const [open, setOpen] = useState(false);
  const lines = text.split("\n").filter((l) => l.trim());
  // One line more is shown rather than a button for it.
  const long = lines.length > SHORT + 1;
  const shown = long && !open ? lines.slice(0, SHORT) : lines;
  return (
    <section className="req-card" aria-label={t.label}>
      <div className="req-card-top">
        <span className="req-card-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z M14 3v5h5 M9 13h6 M9 17h4" /></svg>
        </span>
        <p className="req-card-name">
          <small>{t.label}</small>
          {title && <strong dir="auto">{title}</strong>}
        </p>
        <button type="button" onClick={onRemove}>{t.remove}</button>
      </div>
      {lines.length > 0 && (
        <ul>
          {shown.map((line, i) => {
            const l = readLine(line);
            if (l.name) return <li key={i} data-pair=""><span>{l.name}</span><strong dir="auto">{l.text}</strong></li>;
            if (!l.number && !l.dot) return <li key={i} data-head=""><span>{l.text}</span></li>;
            return <li key={i}><i aria-hidden="true" data-dot={l.dot ? "" : undefined}>{l.number}</i><span>{l.text}</span></li>;
          })}
        </ul>
      )}
      {long && (
        <button type="button" className="req-card-more" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? t.less : fill(t.all, { n: lines.length })}
        </button>
      )}
    </section>
  );
}
