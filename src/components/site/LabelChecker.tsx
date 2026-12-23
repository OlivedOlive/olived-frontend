"use client";

import { useId, useState } from "react";
import type { SiteCopy } from "@/content/copy";
import { fill } from "@/content/copy";
import { CountryPicker } from "./CountryPicker";

export type CheckerMarket = {
  code: string;
  name: string;
  /** Other words that find it in the search. */
  words: string;
  languages: string;
  rules: string | null;
  source: string | null;
  fields: string[];
  /** The country's own page; none for the countries without a Studio template. */
  href: string | null;
};

/**
 * Label checker: the buyer picks the country of sale and ticks what is already on the label; the
 * list shows what is still missing. The fields come from the private label market templates and from
 * content/label-countries.ts; a country without a template gets a quote link instead of the Studio.
 */
export function LabelChecker({ l, markets, studioHref, quote, sourceLabel }: {
  l: SiteCopy["labelChecker"];
  markets: CheckerMarket[];
  studioHref: string;
  quote: { href: string; label: string };
  sourceLabel: string;
}) {
  const id = useId();
  const [code, setCode] = useState(markets[0]!.code);
  const [ticked, setTicked] = useState<Set<number>>(new Set());
  const market = markets.find((m) => m.code === code) ?? markets[0]!;
  const done = market.fields.filter((_, i) => ticked.has(i)).length;
  const total = market.fields.length;
  const toggle = (i: number) =>
    setTicked((s) => {
      const next = new Set(s);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <div className="calc tool-label">
      <section className="calc-card" aria-labelledby={`${id}-in`}>
        <div className="calc-field">
          <label className="form-label" htmlFor={`${id}-country`} id={`${id}-in`}>{l.pickTitle}</label>
          <CountryPicker id={`${id}-country`} countries={markets} value={code} onPick={(next) => { setCode(next); setTicked(new Set()); }} labels={{ search: l.search, none: l.none }} />
        </div>
        <dl className="tool-facts">
          <div>
            <dt>{l.languages}</dt>
            <dd>{market.languages}</dd>
          </div>
          <div>
            <dt>{l.rules}</dt>
            <dd>
              {market.source ? (
                <a href={market.source} target="_blank" rel="noopener noreferrer" title={sourceLabel}>
                  {market.rules ?? sourceLabel} <i aria-hidden="true">↗</i>
                </a>
              ) : (
                market.rules
              )}
            </dd>
          </div>
        </dl>
        {market.href && (
          <div className="ux-actions">
            <a className="ux-button ux-button-secondary" href={market.href}>
              <span>{l.market}</span>
            </a>
          </div>
        )}
      </section>

      <section className="calc-card" aria-labelledby={`${id}-out`}>
        <div className="tool-check-head">
          <h3 id={`${id}-out`}>{l.checkTitle}</h3>
          <p className="tool-progress" aria-live="polite" data-done={done === total}>
            {fill(l.progress, { done, total })}
          </p>
        </div>
        <div className="tool-meter-bar" aria-hidden="true">
          <span style={{ width: `${Math.round((done / total) * 100)}%` }} />
        </div>
        <ul className="tool-checklist">
          {market.fields.map((f, i) => (
            <li key={`${code}-${f}`}>
              <label>
                <input type="checkbox" checked={ticked.has(i)} onChange={() => toggle(i)} />
                <span>{f}</span>
              </label>
            </li>
          ))}
        </ul>
        {done === total && <p className="tool-ok">{l.allDone}</p>}
      </section>

      <div className="calc-foot">
        <p>{l.note}</p>
        <div className="ux-actions">
          <button type="button" className="ux-button ux-button-secondary" onClick={() => setTicked(new Set())}>
            <span>{l.reset}</span>
          </button>
          <a className="ux-button ux-button-primary" href={market.href ? studioHref : quote.href}>
            <span>{market.href ? l.studio : quote.label}</span>
            <i aria-hidden="true">→</i>
          </a>
        </div>
      </div>
    </div>
  );
}
