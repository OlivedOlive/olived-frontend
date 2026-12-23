"use client";

import { useId, useState } from "react";
import { OIL_DENSITY } from "@/content/buyer-tools";
import type { SiteCopy } from "@/content/copy";
import { fill } from "@/content/copy";
import { landedCost, UNIT_SIZES, type Currency, type LandedPart, type PriceBasis } from "@/content/trade-facts";
import { Choices } from "./ContainerPlanner";
import { amount, CurrencyField, Field, money, NumberField, sizeText, ToolFoot } from "./tool-kit";

type Typed = "price" | "quantity" | "origin" | "freight" | "insurance" | "duty" | "dutyKg" | "fees" | "delivery" | "vat";
const NOTHING: Record<Typed, string> = { price: "", quantity: "", origin: "", freight: "", insurance: "", duty: "", dutyKg: "", fees: "", delivery: "", vat: "" };
const PARTS: LandedPart[] = ["goods", "origin", "freight", "insurance", "duty", "fees", "delivery"];

/**
 * Landed cost calculator: the buyer's own price and costs, added up to the cost at the door. It starts
 * empty: the site shows no OLIVED price, and example amounts could be read as one.
 */
export function LandedCost({ l, locale, sizeLabel, quoteHref }: { l: SiteCopy["landedCost"]; locale: string; sizeLabel: string; quoteHref: string }) {
  const id = useId();
  const [currency, setCurrency] = useState<Currency>("EUR");
  const [basis, setBasis] = useState<PriceBasis>("fob");
  const [dutyOn, setDutyOn] = useState<"cif" | "fob">("cif");
  const [ml, setMl] = useState(750);
  const [typed, setTyped] = useState(NOTHING);
  const field = (key: Typed) => (
    <NumberField id={`${id}-${key}`} label={l[key]} value={typed[key]} onChange={(v) => setTyped((t) => ({ ...t, [key]: v }))} />
  );
  const n = Object.fromEntries(Object.entries(typed).map(([k, v]) => [k, amount(v)])) as Record<Typed, number>;
  const cost = landedCost({ ...n, basis, dutyOn });
  const ready = n.price > 0 && n.quantity > 0;
  const whole = money(locale, currency, 0);
  const exact = money(locale, currency);
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 });

  return (
    <div className="calc tool-landed">
      <section className="calc-card" aria-labelledby={`${id}-in`}>
        <h3 id={`${id}-in`}>{l.planTitle}</h3>
        <Choices<PriceBasis> name={`${id}-basis`} legend={l.basis} options={(["exw", "fob", "cif"] as const).map((v) => ({ value: v, label: l.bases[v] }))} value={basis} onChange={setBasis} />
        <div className="calc-fields calc-fields-3">
          {field("price")}
          {field("quantity")}
          <CurrencyField id={`${id}-currency`} label={l.currency} value={currency} onChange={setCurrency} />
        </div>
        <div className="calc-fields">
          {basis === "exw" && field("origin")}
          {basis !== "cif" && field("freight")}
          {basis !== "cif" && field("insurance")}
          {field("duty")}
          {field("dutyKg")}
          {field("fees")}
          {field("delivery")}
          {field("vat")}
        </div>
        {basis !== "cif" && (
          <Choices<"cif" | "fob"> name={`${id}-on`} legend={l.dutyOn} options={(["cif", "fob"] as const).map((v) => ({ value: v, label: l.dutyBases[v] }))} value={dutyOn} onChange={setDutyOn} />
        )}
      </section>

      <section className="calc-card" aria-labelledby={`${id}-out`} aria-live="polite">
        <h3 id={`${id}-out`}>{l.resultTitle}</h3>
        {!ready ? (
          <p className="tool-empty">{l.empty}</p>
        ) : (
          <>
            <div className="calc-results">
              <div className="calc-result"><span>{l.total}</span><strong dir="ltr">{whole(cost.total)}</strong></div>
              <div className="calc-result"><span>{l.perKg}</span><strong dir="ltr">{exact(cost.perKg)}</strong></div>
              <div className="calc-result"><span>{l.perLitre}</span><strong dir="ltr">{exact(cost.perKg * OIL_DENSITY)}</strong></div>
              <div className="calc-result"><span>{`${l.perBottle} · ${sizeText(ml)}`}</span><strong dir="ltr">{exact((cost.perKg * OIL_DENSITY * ml) / 1000)}</strong></div>
            </div>
            <Field id={`${id}-ml`} label={sizeLabel}>
              <select id={`${id}-ml`} className="form-control" value={ml} onChange={(e) => setMl(Number(e.target.value))}>
                {UNIT_SIZES.map((s) => (
                  <option key={s} value={s}>{sizeText(s)}</option>
                ))}
              </select>
            </Field>
            {n.vat > 0 && <p className="tool-ok">{fill(l.withVat, { amount: whole(cost.withVat) })}</p>}
            <h4 className="tool-sub">{l.partsTitle}</h4>
            <ul className="tool-parts">
              {PARTS.filter((p) => cost.parts[p] > 0).map((p) => (
                <li key={p}>
                  <span>{l.parts[p]}</span>
                  <b dir="ltr">{whole(cost.parts[p])}</b>
                  <small dir="ltr">{percent.format(cost.parts[p] / cost.total)}</small>
                  <i aria-hidden="true"><em style={{ width: `${(cost.parts[p] / cost.total) * 100}%` }} /></i>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
      <ToolFoot note={l.note} href={quoteHref} label={l.quote} />
    </div>
  );
}
