"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useSyncExternalStore } from "react";
import { HARVEST_MONTHS, ORDER_OFFERS, ORDER_REGIONS, PRODUCTION_WEEKS, STEP_WEEKS, TRANSIT_WEEKS, type OrderOffer, type OrderRegion } from "@/content/buyer-tools";
import type { SiteCopy } from "@/content/copy";
import { fill } from "@/content/copy";
import { writeDraftFor } from "@/lib/form-draft";
import { Choices } from "./ContainerPlanner";
import { amount, Field, NumberField } from "./tool-kit";

const WEEK = 7 * 86_400_000;
const TIMES = [12, 6, 4, 3, 2, 1] as const;
const UNITS = ["kg", "litres", "bottles"] as const;
type Unit = (typeof UNITS)[number];
const noop = () => () => {};
const iso = (d: Date) => d.toISOString().slice(0, 10);

export type Delivery = { month: Date; quantity: number; orderBy: Date };
/** The year's quantity in equal deliveries (the last one takes the rest), each with the day to order it: confirmation, filling and shipping, and the label work of a first private label order. */
export function supplyPlan(total: number, times: number, first: Date, offer: OrderOffer, region: OrderRegion): Delivery[] {
  const each = Math.round(total / times);
  const weeks = STEP_WEEKS.order + PRODUCTION_WEEKS[offer] + TRANSIT_WEEKS[region];
  return Array.from({ length: times }, (_, i) => {
    const month = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + (i * 12) / times, 1));
    const extra = i === 0 && offer === "privateLabel" ? STEP_WEEKS.artwork : 0;
    return { month, quantity: i === times - 1 ? total - each * (times - 1) : each, orderBy: new Date(month.getTime() - (weeks + extra) * WEEK) };
  });
}

/** Yearly supply planner: one quantity shared over twelve months, which the buyer can change, print, put in a calendar or send to OLIVED. */
export function SupplyPlanner({ l, order, print, tool, locale, contact }: {
  l: SiteCopy["supplyPlanner"];
  order: SiteCopy["orderPlanner"];
  print: string;
  tool: { planTitle: string };
  locale: string;
  contact: Record<OrderOffer, string>;
}) {
  const id = useId();
  const router = useRouter();
  const [offer, setOffer] = useState<OrderOffer>("bulk");
  const [region, setRegion] = useState<OrderRegion>("europe");
  const [unit, setUnit] = useState<Unit>("kg");
  const [times, setTimes] = useState<number>(4);
  const [total, setTotal] = useState("");
  const [start, setStart] = useState("");
  const [changed, setChanged] = useState<Record<number, string>>({});
  // The first delivery depends on the visitor's day: the server renders none.
  const today = useSyncExternalStore(noop, () => iso(new Date()), () => "");
  const soon = today ? new Date(Date.parse(today) + 13 * WEEK).toISOString().slice(0, 7) : "";
  const month = /^\d{4}-\d{2}$/.test(start) ? start : soon;
  const wanted = Math.round(amount(total));
  const plan = month && wanted > 0 ? supplyPlan(wanted, times, new Date(`${month}-01T00:00:00Z`), offer, region) : [];
  const rows = plan.map((d, i) => ({ ...d, quantity: i in changed ? Math.round(amount(changed[i]!)) : d.quantity }));
  const sum = rows.reduce((n, d) => n + d.quantity, 0);
  const number = new Intl.NumberFormat(locale);
  const inMonth = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" });
  const inDays = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const quantity = (n: number) => `${number.format(n)} ${l.units[unit]}`;
  /** A new plan starts from equal deliveries again. */
  const fresh = <T,>(set: (v: T) => void) => (v: T) => { set(v); setChanged({}); };

  const send = () => {
    const url = contact[offer];
    writeDraftFor(new URL(url, window.location.origin).search, {
      message: [
        l.resultTitle,
        `${order.offer}: ${order.offers[offer]}`,
        `${order.region}: ${order.regions[region]}`,
        ...rows.map((d) => `- ${inMonth.format(d.month)}: ${quantity(d.quantity)}`),
        `${l.sum}: ${quantity(sum)}`,
      ].join("\n"),
      requiredBy: month,
    });
    router.push(url);
  };

  const calendar = () => {
    const day = (d: Date) => iso(d).replaceAll("-", "");
    const text = (s: string) => s.replace(/([\\;,])/g, "\\$1");
    const events = rows.flatMap((d, i) => [
      "BEGIN:VEVENT", `UID:${day(d.month)}-${i}-supply@olived.tn`, `DTSTAMP:${day(new Date())}T000000Z`, `DTSTART;VALUE=DATE:${day(d.orderBy)}`,
      `SUMMARY:${text(fill(l.event, { month: inMonth.format(d.month) }))}`, `DESCRIPTION:${text(quantity(d.quantity))}`, "END:VEVENT",
    ]);
    const file = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//OLIVED//Supply planner//EN", ...events, "END:VCALENDAR", ""].join("\r\n");
    const url = URL.createObjectURL(new Blob([file], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "olive-oil-supply-plan.ics";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="calc tool-spec tool-supply">
      <section className="calc-card" aria-labelledby={`${id}-in`}>
        <h3 id={`${id}-in`}>{tool.planTitle}</h3>
        <Choices<OrderOffer> name={`${id}-offer`} legend={order.offer} options={ORDER_OFFERS.map((o) => ({ value: o, label: order.offers[o] }))} value={offer} onChange={setOffer} />
        <Choices<OrderRegion> name={`${id}-region`} legend={order.region} options={ORDER_REGIONS.map((r) => ({ value: r, label: order.regions[r] }))} value={region} onChange={setRegion} />
        <div className="calc-fields">
          <NumberField id={`${id}-total`} label={l.yearly} value={total} onChange={fresh(setTotal)} />
          <Field id={`${id}-unit`} label={l.unit}>
            <select id={`${id}-unit`} className="form-control" value={unit} onChange={(e) => setUnit(e.target.value as Unit)}>
              {UNITS.map((u) => <option key={u} value={u}>{l.units[u]}</option>)}
            </select>
          </Field>
          <Field id={`${id}-start`} label={l.first}>
            <input id={`${id}-start`} className="form-control" type="month" value={month} min={today.slice(0, 7) || undefined} placeholder="YYYY-MM" onChange={(e) => setStart(e.target.value)} />
          </Field>
          <Field id={`${id}-times`} label={l.times}>
            <select id={`${id}-times`} className="form-control" value={times} onChange={(e) => fresh(setTimes)(Number(e.target.value))}>
              {TIMES.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </Field>
        </div>
      </section>

      <section className="calc-card tool-sheet-card" aria-labelledby={`${id}-out`}>
        <div className="buy-sheet">
          <h3 id={`${id}-out`}>{l.resultTitle}</h3>
          {rows.length === 0 ? <p className="tool-empty">{l.empty}</p> : (
            <table className="price-table supply-table">
              <thead><tr><th scope="col">{l.columns.month}</th><th scope="col">{l.columns.quantity} <small>{l.units[unit]}</small></th><th scope="col">{l.columns.orderBy}</th></tr></thead>
              <tbody>
                {rows.map((d, i) => (
                  <tr key={iso(d.month)}>
                    <th scope="row">
                      {inMonth.format(d.month)}
                      {(HARVEST_MONTHS as readonly number[]).includes(d.month.getUTCMonth() + 1) && <em>{l.harvest}</em>}
                    </th>
                    <td><input className="form-control" type="text" inputMode="numeric" dir="ltr" maxLength={12} aria-label={`${l.columns.quantity}, ${inMonth.format(d.month)}`} value={changed[i] ?? String(d.quantity)} onChange={(e) => setChanged((c) => ({ ...c, [i]: e.target.value.replace(/\D/g, "") }))} /></td>
                    <td>{inDays.format(d.orderBy)}{iso(d.orderBy) < today && <small>{l.late}</small>}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr><th scope="row">{l.sum}</th><td colSpan={2}><strong>{quantity(sum)}</strong></td></tr></tfoot>
            </table>
          )}
        </div>
        {sum !== wanted && rows.length > 0 && <p className="tool-warn" role="status">{fill(l.differs, { sum: quantity(sum), total: quantity(wanted) })}</p>}
        {rows.length > 0 && (
          <div className="ux-actions">
            <button type="button" className="ux-button ux-button-primary" onClick={send}><span>{l.send}</span><i aria-hidden="true">→</i></button>
            <button type="button" className="ux-button ux-button-secondary" onClick={calendar}><span>{l.calendar}</span></button>
            <button type="button" className="ux-button ux-button-secondary" onClick={() => window.print()}><span>{print}</span></button>
          </div>
        )}
        <p className="tool-line">{l.note}</p>
      </section>
    </div>
  );
}
