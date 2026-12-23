"use client";

import { useId, useState } from "react";
import { OIL_DENSITY } from "@/content/buyer-tools";
import type { SiteCopy } from "@/content/copy";
import { fill } from "@/content/copy";
import { compareBottling, UNIT_SIZES, type Currency } from "@/content/trade-facts";
import { amount, CurrencyField, Field, money, NumberField, sizeText, ToolFoot } from "./tool-kit";

type Typed = "bottles" | "oilKg" | "pack" | "fill" | "loss" | "homeFreight" | "homeDuty" | "finished" | "thereFreight" | "duty";
const NOTHING: Record<Typed, string> = { bottles: "", oilKg: "", pack: "", fill: "", loss: "", homeFreight: "", homeDuty: "", finished: "", thereFreight: "", duty: "" };

/** The cost of one bottle, both ways: oil in bulk bottled at home, or bottled in Tunisia. The buyer's own numbers only. */
export function BottlingCompare({ l, currencyLabel, locale, quoteHref }: { l: SiteCopy["bottling"]; currencyLabel: string; locale: string; quoteHref: string }) {
  const id = useId();
  const [currency, setCurrency] = useState<Currency>("EUR");
  const [ml, setMl] = useState(500);
  const [typed, setTyped] = useState(NOTHING);
  const field = (key: Typed, label: string) => (
    <NumberField id={`${id}-${key}`} label={label} value={typed[key]} onChange={(v) => setTyped((t) => ({ ...t, [key]: v }))} />
  );
  const n = Object.fromEntries(Object.entries(typed).map(([k, v]) => [k, amount(v)])) as Record<Typed, number>;
  const ready = n.oilKg > 0 && n.finished > 0;
  const cost = compareBottling({ ...n, ml }, OIL_DENSITY);
  const exact = money(locale, currency);
  const gap = Math.abs(cost.difference);
  const max = Math.max(cost.home, cost.there) || 1;
  const verdict = gap < 0.005 ? l.same : fill(cost.difference > 0 ? l.homeWins : l.thereWins, { amount: exact(gap) });

  return (
    <div className="calc tool-bottling">
      <section className="calc-card" aria-labelledby={`${id}-in`}>
        <h3 id={`${id}-in`}>{l.planTitle}</h3>
        <div className="calc-fields calc-fields-3">
          <Field id={`${id}-ml`} label={l.size}>
            <select id={`${id}-ml`} className="form-control" value={ml} onChange={(e) => setMl(Number(e.target.value))}>
              {UNIT_SIZES.map((s) => (
                <option key={s} value={s}>{sizeText(s)}</option>
              ))}
            </select>
          </Field>
          {field("bottles", l.bottles)}
          <CurrencyField id={`${id}-currency`} label={currencyLabel} value={currency} onChange={setCurrency} />
        </div>
        <fieldset className="tool-group">
          <legend>{l.home}</legend>
          <div className="calc-fields">
            {field("oilKg", l.oilKg)}
            {field("pack", l.pack)}
            {field("fill", l.fill)}
            {field("loss", l.loss)}
            {field("homeFreight", l.freight)}
            {field("homeDuty", l.duty)}
          </div>
        </fieldset>
        <fieldset className="tool-group">
          <legend>{l.there}</legend>
          <div className="calc-fields">
            {field("finished", l.finished)}
            {field("thereFreight", l.freight)}
            {field("duty", l.duty)}
          </div>
        </fieldset>
      </section>

      <section className="calc-card" aria-labelledby={`${id}-out`} aria-live="polite">
        <h3 id={`${id}-out`}>{l.resultTitle}</h3>
        {!ready ? (
          <p className="tool-empty">{l.empty}</p>
        ) : (
          <>
            <ul className="tool-duel">
              {([["home", l.home, cost.home], ["there", l.there, cost.there]] as const).map(([key, label, value]) => (
                <li key={key} data-best={gap >= 0.005 && value === Math.min(cost.home, cost.there)}>
                  <span>{label}</span>
                  <strong dir="ltr">{exact(value)}</strong>
                  <i aria-hidden="true"><em style={{ width: `${(value / max) * 100}%` }} /></i>
                </li>
              ))}
            </ul>
            <p className="tool-ok">{verdict}</p>
            {n.bottles > 0 && gap >= 0.005 && <p className="tool-line">{fill(l.order, { amount: money(locale, currency, 0)(gap * n.bottles) })}</p>}
          </>
        )}
      </section>
      <ToolFoot note={l.note} href={quoteHref} label={l.quote} />
    </div>
  );
}
