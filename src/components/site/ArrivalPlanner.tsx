"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { DateField } from "@/components/DateField";
import { ORDER_OFFERS, ORDER_REGIONS, PRODUCTION_WEEKS, STEP_WEEKS, type OrderOffer } from "@/content/buyer-tools";
import { fill, type SiteCopy } from "@/content/copy";
import { addDays, CUSTOMS_DAYS, lastOrderDay, MOMENTS, portDays, PORTS, prepareDays, type Range, type SeaRoute } from "@/content/ports";
import { Choices } from "./ContainerPlanner";
import { amount, Field, NumberField, ToolFoot } from "./tool-kit";

const noop = () => () => {};

/** From the confirmed order to the arrival at the buyer's port, and the last day to order for the big sales moments. */
export function ArrivalPlanner({ l, order, locale, countries, contact, quote }: {
  l: SiteCopy["topics"]["arrival"];
  /** The offers, regions and steps carry the same names as in the order planner. */
  order: SiteCopy["orderPlanner"];
  locale: string;
  countries: Record<string, string>;
  contact: Record<OrderOffer, string>;
  quote: string;
}) {
  const id = useId();
  const [portId, setPort] = useState("rotterdam");
  const [offer, setOffer] = useState<OrderOffer>("bulk");
  const [route, setRoute] = useState<SeaRoute | "">("");
  const [date, setDate] = useState("");
  const [own, setOwn] = useState("");
  // Dates depend on the visitor's day: the server renders none, the browser fills in today.
  const today = useSyncExternalStore(noop, () => new Date().toISOString().slice(0, 10), () => "");
  const start = /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : today;

  const port = PORTS.find((p) => p.id === portId)!;
  // Ships avoid Suez today, except for Jeddah, which lies just behind it.
  const way = route || (port.cape && port.id !== "jeddah" ? "cape" : "suez");
  const given = Math.min(120, Math.round(amount(own)));
  const sea: Range = given ? [given, given] : portDays(port, way);
  const ready = prepareDays(offer);
  const total: Range = [ready + sea[0] + CUSTOMS_DAYS[0], ready + sea[1] + CUSTOMS_DAYS[1]];

  const long = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const short = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" });
  const days = ([from, to]: Range) => fill(l.days, { from, to });
  const span = ([from, to]: Range) => fill(l.between, { from: short.format(addDays(start, from)), to: short.format(addDays(start, to)) });
  const oneSpan = new Intl.NumberFormat(locale, { style: "unit", unit: "day", unitDisplay: "long" });
  const week = (n: number) => fill(order.weeks, { n });
  const production = (STEP_WEEKS.order + (offer === "privateLabel" ? STEP_WEEKS.artwork : 0)) * 7;

  return (
    <div className="calc tool-order tool-arrival">
      <section className="calc-card" aria-labelledby={`${id}-in`}>
        <h3 id={`${id}-in`}>{l.toolTitle}</h3>
        <Field id={`${id}-port`} label={l.port}>
          <select id={`${id}-port`} className="form-control" value={portId} onChange={(e) => { setPort(e.target.value); setRoute(""); }}>
            {ORDER_REGIONS.map((r) => (
              <optgroup key={r} label={order.regions[r]}>
                {PORTS.filter((p) => p.region === r).map((p) => <option key={p.id} value={p.id}>{p.name}, {countries[p.country]}</option>)}
              </optgroup>
            ))}
          </select>
        </Field>
        <Choices<OrderOffer> name={`${id}-offer`} legend={order.offer} options={ORDER_OFFERS.map((o) => ({ value: o, label: order.offers[o] }))} value={offer} onChange={setOffer} />
        {port.cape && !given && (
          <Choices<SeaRoute> name={`${id}-route`} legend={l.route} options={(["cape", "suez"] as const).map((r) => ({ value: r, label: l.routes[r] }))} value={way} onChange={setRoute} />
        )}
        <Field id={`${id}-date`} label={l.day}>
          <DateField kind="date" id={`${id}-date`} className="form-control" value={start} min="today" clearable={false} locale={locale} onChange={setDate} />
        </Field>
        <NumberField id={`${id}-own`} label={l.own} value={own} onChange={setOwn} />
        <p className="calc-hint">{l.ownHint}</p>
      </section>

      <section className="calc-card" aria-labelledby={`${id}-out`} aria-live="polite">
        <h3 id={`${id}-out`}>{l.resultTitle}</h3>
        {start && (
          <>
            <p className="tool-headline">{fill(l.between, { from: long.format(addDays(start, total[0])), to: long.format(addDays(start, total[1])) })}</p>
            <ol className="tool-timeline">
              <li data-step="order"><time dateTime={start}>{short.format(addDays(start, 0))}</time><strong>{order.steps.order}</strong><span>{week(STEP_WEEKS.order)}</span></li>
              {offer === "privateLabel" && (
                <li data-step="artwork"><time>{short.format(addDays(start, STEP_WEEKS.order * 7))}</time><strong>{order.steps.artwork}</strong><span>{week(STEP_WEEKS.artwork)}</span></li>
              )}
              <li data-step="production"><time>{short.format(addDays(start, production))}</time><strong>{order.steps.production}</strong><span>{week(PRODUCTION_WEEKS[offer])}</span></li>
              <li data-step="shipping"><time>{short.format(addDays(start, ready))}</time><strong>{order.steps.shipping} · {port.name}</strong><span>{given ? oneSpan.format(given) : days(sea)}</span></li>
              <li data-step="customs"><time>{span([ready + sea[0], ready + sea[1]])}</time><strong>{l.customs}</strong><span>{days(CUSTOMS_DAYS)}</span></li>
              <li data-step="arrival"><time>{span(total)}</time><strong>{order.steps.arrival}</strong></li>
            </ol>
          </>
        )}
      </section>

      <section className="calc-card tool-moments" aria-labelledby={`${id}-last`}>
        <h3 id={`${id}-last`}>{l.latestTitle}</h3>
        <ul>
          {today && MOMENTS.map((m) => {
            const last = lastOrderDay(m, today, total[1]);
            return last && (
              <li key={m} data-moment={m}>
                <span>{l.moments[m]} · {long.format(last.on)}</span>
                <strong>{fill(l.latest, { date: long.format(last.order) })}</strong>
              </li>
            );
          })}
        </ul>
        <p className="calc-hint">{l.momentsNote}</p>
      </section>

      <ToolFoot note={l.note} href={contact[offer]} label={quote} />
    </div>
  );
}
