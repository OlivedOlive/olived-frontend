"use client";

import { useId, useState } from "react";
import { OIL_DENSITY } from "@/content/buyer-tools";
import type { SiteCopy } from "@/content/copy";
import { fill } from "@/content/copy";
import { offerCost, UNIT_SIZES, type Currency, type OfferTerm, type OfferUnit } from "@/content/trade-facts";
import { Choices } from "./ContainerPlanner";
import { amount, CurrencyField, Field, money, NumberField, sizeText, ToolFoot } from "./tool-kit";

type Cost = "origin" | "freight" | "insurance" | "duty" | "dutyKg" | "fees" | "delivery";
type Offer = Record<Cost | "price" | "name", string> & { key: number; unit: OfferUnit; ml: number; term: OfferTerm };
const newOffer = (key: number): Offer => ({ key, name: "", price: "", unit: "kg", ml: 750, term: "fob", origin: "", freight: "", insurance: "", duty: "", dutyKg: "", fees: "", delivery: "" });
/** The costs the buyer still pays, by delivery term: the others are inside the price. */
const COSTS: Record<OfferTerm, Cost[]> = {
  exw: ["origin", "freight", "insurance", "duty", "dutyKg", "fees", "delivery"],
  fob: ["freight", "insurance", "duty", "dutyKg", "fees", "delivery"],
  cif: ["duty", "dutyKg", "fees", "delivery"],
  door: ["duty", "dutyKg", "fees"],
};
const UNITS: OfferUnit[] = ["kg", "litre", "tonne", "bottle"];

/** Two or three suppliers' offers brought to the same quantity, the same place and the same unit. Starts empty: no example price could be read as an OLIVED one. */
export function CompareOffers({ l, tool, locale, sizeLabel, quoteHref }: { l: SiteCopy["compareOffers"]; tool: SiteCopy["landedCost"]; locale: string; sizeLabel: string; quoteHref: string }) {
  const id = useId();
  const [quantity, setQuantity] = useState("");
  const [currency, setCurrency] = useState<Currency>("EUR");
  const [dutyOn, setDutyOn] = useState<"cif" | "fob">("cif");
  const [offers, setOffers] = useState([newOffer(1), newOffer(2)]);
  const change = (key: number, part: Partial<Offer>) => setOffers((list) => list.map((o) => (o.key === key ? { ...o, ...part } : o)));

  const kg = amount(quantity);
  const named = offers.map((o, i) => ({ ...o, label: o.name.trim() || fill(l.offer, { n: i + 1 }) }));
  const results = named.filter((o) => amount(o.price) > 0).map((o) => ({
    ...o,
    cost: offerCost({
      unit: o.unit, ml: o.ml, term: o.term, dutyOn, price: amount(o.price), origin: amount(o.origin), freight: amount(o.freight), insurance: amount(o.insurance),
      duty: amount(o.duty), dutyKg: amount(o.dutyKg), fees: amount(o.fees), delivery: amount(o.delivery),
    }, kg, OIL_DENSITY),
  })).sort((a, b) => a.cost.total - b.cost.total);
  const ready = kg > 0 && results.length > 1;
  const [best, second] = results;
  const highest = results.at(-1)?.cost.perLitre ?? 1;
  const whole = money(locale, currency, 0);
  const exact = money(locale, currency);
  // Cents hide a small gap per litre, which is a large one for a container.
  const gap = ready ? second!.cost.perLitre - best!.cost.perLitre : 0;
  const small = money(locale, currency, gap < 0.1 ? 3 : 2);
  const mixed = results.some((o) => o.unit === "bottle") && results.some((o) => o.unit !== "bottle");
  const termName: Record<OfferTerm, string> = { ...tool.bases, door: l.door };

  return (
    <div className="calc tool-offers">
      <section className="calc-card" aria-labelledby={`${id}-order`}>
        <h3 id={`${id}-order`}>{l.sharedTitle}</h3>
        <div className="calc-fields">
          <NumberField id={`${id}-quantity`} label={tool.quantity} value={quantity} onChange={setQuantity} />
          <CurrencyField id={`${id}-currency`} label={tool.currency} value={currency} onChange={setCurrency} />
        </div>
        <Choices<"cif" | "fob"> name={`${id}-on`} legend={tool.dutyOn} options={(["cif", "fob"] as const).map((v) => ({ value: v, label: tool.dutyBases[v] }))} value={dutyOn} onChange={setDutyOn} />
      </section>

      <div className="offer-list" data-count={offers.length}>
        {named.map((o, i) => (
          <section key={o.key} className="calc-card" aria-labelledby={`${id}-${o.key}`}>
            <h3 id={`${id}-${o.key}`}>{fill(l.offer, { n: i + 1 })}</h3>
            <Field id={`${id}-${o.key}-name`} label={l.name}>
              <input id={`${id}-${o.key}-name`} className="form-control" type="text" autoComplete="off" maxLength={60} value={o.name} onChange={(e) => change(o.key, { name: e.target.value })} />
            </Field>
            <div className="calc-fields">
              <NumberField id={`${id}-${o.key}-price`} label={l.price} value={o.price} onChange={(price) => change(o.key, { price })} />
              <Field id={`${id}-${o.key}-unit`} label={l.per}>
                <select id={`${id}-${o.key}-unit`} className="form-control" value={o.unit} onChange={(e) => change(o.key, { unit: e.target.value as OfferUnit })}>
                  {UNITS.map((u) => <option key={u} value={u}>{l.units[u]}</option>)}
                </select>
              </Field>
            </div>
            {o.unit === "bottle" && (
              <Field id={`${id}-${o.key}-ml`} label={sizeLabel}>
                <select id={`${id}-${o.key}-ml`} className="form-control" value={o.ml} onChange={(e) => change(o.key, { ml: Number(e.target.value) })}>
                  {UNIT_SIZES.map((s) => <option key={s} value={s}>{sizeText(s)}</option>)}
                </select>
              </Field>
            )}
            <Field id={`${id}-${o.key}-term`} label={tool.basis}>
              <select id={`${id}-${o.key}-term`} className="form-control" value={o.term} onChange={(e) => change(o.key, { term: e.target.value as OfferTerm })}>
                {(Object.keys(COSTS) as OfferTerm[]).map((t) => <option key={t} value={t}>{termName[t]}</option>)}
              </select>
            </Field>
            <fieldset className="offer-costs">
              <legend>{l.extra}</legend>
              {COSTS[o.term].map((c) => (
                <NumberField key={c} id={`${id}-${o.key}-${c}`} label={tool[c]} value={o[c]} onChange={(v) => change(o.key, { [c]: v })} />
              ))}
            </fieldset>
            {offers.length > 2 && <button type="button" className="tool-link" onClick={() => setOffers((list) => list.filter((x) => x.key !== o.key))}>{l.remove}</button>}
          </section>
        ))}
      </div>
      {offers.length < 3 && (
        <button type="button" className="ux-button ux-button-ghost offer-add" onClick={() => setOffers((list) => [...list, newOffer(Math.max(...list.map((o) => o.key)) + 1)])}>
          <span>{l.add}</span> <i aria-hidden="true">+</i>
        </button>
      )}

      <section className="calc-card" aria-labelledby={`${id}-out`} aria-live="polite">
        <h3 id={`${id}-out`}>{tool.resultTitle}</h3>
        {!ready ? (
          <p className="tool-empty">{l.empty}</p>
        ) : (
          <>
            <p className="tool-headline">{gap < 0.0005 ? l.same : fill(l.headline, { name: best!.label, other: second!.label, amount: small(gap) })}</p>
            {gap >= 0.0005 && <p className="tool-ok">{fill(l.saving, { amount: whole(second!.cost.total - best!.cost.total) })}</p>}
            <ul className="tool-duel">
              {results.map((o) => (
                <li key={o.key} data-best={o === best}>
                  <span>{o.label}</span>
                  <strong dir="ltr">{exact(o.cost.perLitre)}</strong>
                  <i aria-hidden="true"><em style={{ width: `${(o.cost.perLitre / highest) * 100}%` }} /></i>
                  <dl className="offer-sums">
                    <div><dt>{tool.perLitre}</dt><dd dir="ltr">{exact(o.cost.perLitre)}</dd></div>
                    <div><dt>{tool.perKg}</dt><dd dir="ltr">{exact(o.cost.perKg)}</dd></div>
                    <div><dt>{tool.parts.goods}</dt><dd dir="ltr">{whole(o.cost.goods)}</dd></div>
                    <div><dt>{l.extra}</dt><dd dir="ltr">{whole(o.cost.extra)}</dd></div>
                    <div><dt>{tool.total}</dt><dd dir="ltr">{whole(o.cost.total)}</dd></div>
                  </dl>
                </li>
              ))}
            </ul>
            {mixed && <p className="tool-warn">{l.mixed}</p>}
          </>
        )}
      </section>
      <ToolFoot note={tool.note} href={quoteHref} label={tool.quote} />
    </div>
  );
}
