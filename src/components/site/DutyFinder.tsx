"use client";

import { useId, useState } from "react";
import type { SiteCopy } from "@/content/copy";

export type DutyMarket = {
  code: string;
  name: string;
  tools: { name: string; url: string }[];
  note: string;
  noteSource: string | null;
  href: string;
};

/** Import duty finder: the country of import, its official tariff tool and what to know there. */
export function DutyFinder({ l, markets, other, sourceLabel }: {
  l: SiteCopy["importDuties"];
  markets: DutyMarket[];
  other: { name: string; url: string }[];
  sourceLabel: string;
}) {
  const id = useId();
  const [code, setCode] = useState(markets[0]!.code);
  const m = markets.find((x) => x.code === code) ?? markets[0]!;

  return (
    <div className="calc tool-duty">
      <section className="calc-card" aria-labelledby={`${id}-in`}>
        <div className="calc-field">
          <label className="form-label" htmlFor={`${id}-country`} id={`${id}-in`}>{l.pickTitle}</label>
          <select id={`${id}-country`} className="form-control" value={code} onChange={(e) => setCode(e.target.value)}>
            {markets.map((x) => (
              <option key={x.code} value={x.code}>{x.name}</option>
            ))}
          </select>
        </div>
        <div className="tool-code">
          <span>{l.codeTitle}</span>
          <strong dir="ltr">1509.20</strong>
          <p>{l.codeText}</p>
        </div>
      </section>

      <section className="calc-card" aria-labelledby={`${id}-out`} aria-live="polite">
        <h3 id={`${id}-out`}>{m.name}</h3>
        <p className="form-label">{l.toolsTitle}</p>
        <ul className="tool-links">
          {m.tools.map((x) => (
            <li key={x.url}>
              <a href={x.url} target="_blank" rel="noopener noreferrer">{x.name} <i aria-hidden="true">↗</i></a>
            </li>
          ))}
        </ul>
        <p className="form-label">{l.noteTitle}</p>
        <p className="tool-note">
          {m.note}
          {m.noteSource && (
            <>
              {" "}
              <a href={m.noteSource} target="_blank" rel="noopener noreferrer">{sourceLabel} <i aria-hidden="true">↗</i></a>
            </>
          )}
        </p>
        <div className="ux-actions">
          <a className="ux-button ux-button-secondary" href={m.href}>
            <span>{l.countryPage}</span>
          </a>
        </div>
      </section>

      <div className="calc-foot">
        <p>{l.note}</p>
        <p className="tool-other">
          {l.other}:{" "}
          {other.map((x, i) => (
            <span key={x.url}>
              {i > 0 && " · "}
              <a href={x.url} target="_blank" rel="noopener noreferrer">{x.name}</a>
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
