"use client";

import { useId, useState } from "react";
import type { SiteCopy } from "@/content/copy";
import { fill } from "@/content/copy";
import { US_ORIGINS, usDuty, usMatch, type UsOrigin, type UsPack } from "@/content/market-news";
import { Choices } from "./ContainerPlanner";
import { amount, Field, money, NumberField, ToolFoot } from "./tool-kit";

const NOTHING = { ownPrice: "", ownFreight: "", price: "", freight: "", quantity: "" };

/** Oil from Tunisia and from another origin in the US port: the buyer's own prices, with the duty of each origin. It starts empty: no OLIVED price is shown. */
export function UsaCompare({ l, tool, names, locale, quoteHref }: {
  l: SiteCopy["usaCompare"];
  tool: SiteCopy["landedCost"];
  names: Record<UsOrigin | "TN", string>;
  locale: string;
  quoteHref: string;
}) {
  const id = useId();
  const [other, setOther] = useState<UsOrigin>("ES");
  const [pack, setPack] = useState<UsPack>("small");
  const [typed, setTyped] = useState(NOTHING);
  const field = (key: keyof typeof NOTHING, label: string) => (
    <NumberField id={`${id}-${key}`} label={label} value={typed[key]} onChange={(v) => setTyped((t) => ({ ...t, [key]: v }))} />
  );
  const exact = money(locale, "USD");
  const whole = money(locale, "USD", 0);
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 });
  const side = (code: UsOrigin | "TN", price: number, freight: number) => {
    const duty = usDuty(code, price, pack);
    return { code, price, freight, duty, cost: price + freight + duty };
  };
  const own = side("TN", amount(typed.ownPrice), amount(typed.ownFreight));
  const rival = side(other, amount(typed.price), amount(typed.freight));
  const ready = own.price > 0 && rival.price > 0;
  const gap = Math.abs(own.cost - rival.cost);
  const best = own.cost <= rival.cost ? own : rival;
  const top = Math.max(own.cost, rival.cost);
  const kg = amount(typed.quantity);
  const match = usMatch(other, own.cost, rival.freight, pack);

  return (
    <div className="calc tool-landed">
      <section className="calc-card" aria-labelledby={`${id}-in`}>
        <h3 id={`${id}-in`}>{tool.planTitle}</h3>
        <Field id={`${id}-other`} label={l.other}>
          <select id={`${id}-other`} className="form-control" value={other} onChange={(e) => setOther(e.target.value as UsOrigin)}>
            {US_ORIGINS.map((c) => <option key={c} value={c}>{names[c]}</option>)}
          </select>
        </Field>
        <Choices<UsPack> name={`${id}-pack`} legend={l.pack} options={(["small", "large"] as const).map((v) => ({ value: v, label: l.packs[v] }))} value={pack} onChange={setPack} />
        <div className="calc-fields">
          {field("ownPrice", fill(l.price, { country: names.TN }))}
          {field("ownFreight", fill(l.freight, { country: names.TN }))}
          {field("price", fill(l.price, { country: names[other] }))}
          {field("freight", fill(l.freight, { country: names[other] }))}
        </div>
        {field("quantity", tool.quantity)}
      </section>

      <section className="calc-card" aria-labelledby={`${id}-out`} aria-live="polite">
        <h3 id={`${id}-out`}>{l.resultTitle}</h3>
        {!ready ? <p className="tool-empty">{l.empty}</p> : (
          <>
            <ul className="tool-duel">
              {[own, rival].map((s) => (
                <li key={s.code} data-best={s === best}>
                  <span>{names[s.code]}</span>
                  <strong dir="ltr">{exact(s.cost)}</strong>
                  <i aria-hidden="true"><em style={{ width: `${(s.cost / top) * 100}%` }} /></i>
                  <small>{fill(l.duty, { amount: exact(s.duty), percent: percent.format(s.duty / s.price) })}</small>
                </li>
              ))}
            </ul>
            <p className="tool-ok">{gap < 0.005 ? l.same : fill(l.saving, { country: names[best.code], amount: exact(gap) })}</p>
            {kg > 0 && gap >= 0.005 && <p className="tool-headline">{fill(l.total, { quantity: new Intl.NumberFormat(locale).format(kg), amount: whole(gap * kg) })}</p>}
            {match > 0 && <p className="tool-line">{fill(l.match, { country: names[other], price: exact(match) })}</p>}
          </>
        )}
      </section>
      <ToolFoot note={l.note} href={quoteHref} label={tool.quote} />
    </div>
  );
}
