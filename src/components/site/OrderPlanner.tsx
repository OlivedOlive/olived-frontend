"use client";

import { useId, useState, useSyncExternalStore } from "react";
import {
  HARVEST_MONTHS, ORDER_OFFERS, ORDER_REGIONS, PRODUCTION_WEEKS, STEP_WEEKS, TRANSIT_WEEKS,
  type OrderOffer, type OrderRegion, type OrderStep,
} from "@/content/buyer-tools";
import { DateField } from "@/components/DateField";
import type { SiteCopy } from "@/content/copy";
import { fill } from "@/content/copy";
import { Choices } from "./ContainerPlanner";

const DAY = 86_400_000;
const WEEK = 7 * DAY;
const iso = (d: Date) => d.toISOString().slice(0, 10);
const noop = () => () => {};

/** The steps of an order, counted back from the arrival date: start date and length of each. */
export function timeline(arrival: Date, offer: OrderOffer, region: OrderRegion) {
  const steps: { step: OrderStep; weeks: number }[] = [
    { step: "samples", weeks: STEP_WEEKS.samples },
    { step: "approval", weeks: STEP_WEEKS.approval },
    { step: "order", weeks: STEP_WEEKS.order },
    ...(offer === "privateLabel" ? [{ step: "artwork" as const, weeks: STEP_WEEKS.artwork }] : []),
    { step: "production", weeks: PRODUCTION_WEEKS[offer] },
    { step: "shipping", weeks: TRANSIT_WEEKS[region] },
  ];
  const total = steps.reduce((sum, s) => sum + s.weeks, 0);
  let at = arrival.getTime() - total * WEEK;
  const out = steps.map((s) => {
    const start = new Date(at);
    at += s.weeks * WEEK;
    return { ...s, start };
  });
  return { steps: [...out, { step: "arrival" as const, weeks: 0, start: arrival }], total };
}

/** Order timeline planner: the date the oil must arrive, counted back to the day to ask for samples. */
export function OrderPlanner({ l, locale, quoteHref }: { l: SiteCopy["orderPlanner"]; locale: string; quoteHref: string }) {
  const id = useId();
  const [date, setDate] = useState("");
  const [offer, setOffer] = useState<OrderOffer>("bulk");
  const [region, setRegion] = useState<OrderRegion>("europe");
  // Dates depend on the visitor's day: the server renders none, the browser fills in today.
  const todayIso = useSyncExternalStore(noop, () => iso(new Date()), () => "");
  const today = todayIso ? new Date(`${todayIso}T00:00:00Z`) : null;
  const chosen = date || (today ? iso(new Date(today.getTime() + 16 * WEEK)) : "");

  const arrival = chosen ? new Date(`${chosen}T00:00:00Z`) : null;
  const plan = arrival && !Number.isNaN(arrival.getTime()) ? timeline(arrival, offer, region) : null;
  const long = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const short = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" });
  const late = plan && today ? plan.steps[0]!.start.getTime() < today.getTime() : false;
  const inHarvest = arrival ? (HARVEST_MONTHS as readonly number[]).includes(arrival.getUTCMonth() + 1) : false;

  return (
    <div className="calc tool-order">
      <section className="calc-card" aria-labelledby={`${id}-in`}>
        <h3 id={`${id}-in`}>{l.planTitle}</h3>
        <div className="calc-field">
          <label className="form-label" htmlFor={`${id}-date`}>{l.date}</label>
          <DateField kind="date" id={`${id}-date`} className="form-control" value={chosen} min="today" clearable={false} locale={locale} onChange={setDate} />
        </div>
        <Choices<OrderOffer> name={`${id}-offer`} legend={l.offer} options={ORDER_OFFERS.map((o) => ({ value: o, label: l.offers[o] }))} value={offer} onChange={setOffer} />
        <Choices<OrderRegion> name={`${id}-region`} legend={l.region} options={ORDER_REGIONS.map((r) => ({ value: r, label: l.regions[r] }))} value={region} onChange={setRegion} />
      </section>

      <section className="calc-card" aria-labelledby={`${id}-out`} aria-live="polite">
        <h3 id={`${id}-out`}>{l.resultTitle}</h3>
        {plan && (
          <>
            <p className="tool-headline">{fill(l.startBy, { date: long.format(plan.steps[0]!.start) })}</p>
            {late && <p className="tool-warn">{fill(l.late, { n: plan.total })}</p>}
            <ol className="tool-timeline">
              {plan.steps.map((s) => (
                <li key={s.step} data-step={s.step}>
                  <time dateTime={iso(s.start)}>{short.format(s.start)}</time>
                  <strong>{l.steps[s.step]}</strong>
                  {s.weeks > 0 && <span>{fill(l.weeks, { n: s.weeks })}</span>}
                </li>
              ))}
            </ol>
            {inHarvest && <p className="tool-ok">{l.harvest}</p>}
          </>
        )}
      </section>

      <div className="calc-foot">
        <p>{l.note}</p>
        <div className="ux-actions">
          <a className="ux-button ux-button-primary" href={quoteHref}>
            <span>{l.quote}</span>
            <i aria-hidden="true">→</i>
          </a>
        </div>
      </div>
    </div>
  );
}
