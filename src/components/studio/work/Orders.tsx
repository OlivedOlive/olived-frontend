"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { DateField } from "@/components/DateField";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { fmt, intlLocale, plur } from "@/lib/studio/i18n/format";
import { postJson } from "@/lib/studio/post";
import { INCOTERMS, type DesignOrder, type OrderStatus } from "@/lib/studio/types";
import { AdminTrack } from "./AdminTrack";
import { AddOrderPaper, OrderPapers } from "./OrderPapers";
import { TrackSteps } from "./TrackSteps";

const TONE: Record<OrderStatus, string> = { RECEIVED: "wk-pill-gold", CONFIRMED: "wk-pill-ok", CANCELLED: "wk-pill-off" };

export function OrderStatusPill({ status }: { status: OrderStatus }) {
  const { m } = useStudioI18n();
  return <span className={`wk-pill ${TONE[status]}`}>{m.work.orderStatus[status]}</span>;
}

/** The order request form of an approved design, filled in from an earlier order when the client orders `again`. */
/** `countries` comes from countryOptionsFor on the server, so server and browser render the same names. */
export function OrderForm({ designId, defaultCountry, countries, again }: { designId: string; defaultCountry: string; countries: { code: string; name: string }[]; again?: DesignOrder }) {
  const { m, locale } = useStudioI18n();
  const w = m.work;
  const router = useRouter();
  const [values, setValues] = useState({
    quantity: again ? String(again.quantity) : "",
    country: again?.country ?? (countries.some((c) => c.code === defaultCountry) ? defaultCountry : ""),
    city: again?.city ?? "", address: again?.address ?? "", incoterm: again?.incoterm ?? "", wantedBy: "", notes: again?.notes ?? "",
  });
  const [fields, setFields] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "good" | "bad"; text: string } | null>(null);
  const set = (key: keyof typeof values) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [key]: e.target.value }));

  async function send(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    setFields({});
    const result = await postJson(`/designs/${designId}/orders`, { ...values, quantity: Number(values.quantity) });
    setBusy(false);
    if (!result.ok) {
      setFields(result.fields);
      return setMessage({ tone: "bad", text: result.error });
    }
    setValues((v) => ({ ...v, quantity: "", notes: "" }));
    setMessage({ tone: "good", text: w.sent });
    router.refresh();
  }

  const optional = <em className="studio-optional"> {w.optional}</em>;
  const field = (key: keyof typeof values, label: string, input: React.ReactNode, isOptional = false, wide = false) => (
    <label className={`studio-auth-field${wide ? " studio-form-wide" : ""}`}>
      <span>{label}{isOptional && optional}</span>
      <span className="studio-auth-input" data-invalid={Boolean(fields[key])}>{input}</span>
      {fields[key] && <span className="studio-auth-error">{fields[key]}</span>}
    </label>
  );

  return (
    <form onSubmit={send} className="grid gap-4">
      {again && <p className="wk-again">{fmt(w.againFrom, { date: new Date(again.createdAt).toLocaleDateString(intlLocale(locale), { day: "numeric", month: "long", year: "numeric" }) })}</p>}
      <div className="studio-form-grid">
        {field("quantity", w.quantity, <input type="number" inputMode="numeric" min={1} max={10000000} step={1} required value={values.quantity} onChange={set("quantity")} />)}
        {field("incoterm", w.incoterm, (
          <select value={values.incoterm} onChange={set("incoterm")}>
            <option value="">{w.incotermAdvice}</option>
            {INCOTERMS.map((term) => <option key={term} value={term}>{term}</option>)}
          </select>
        ), true)}
        {field("country", w.country, (
          <select value={values.country} onChange={set("country")} required autoComplete="country">
            <option value="">{m.common.choose}</option>
            {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
          </select>
        ))}
        {field("city", w.city, <input value={values.city} onChange={set("city")} required maxLength={120} autoComplete="address-level2" />)}
        {field("address", w.address, <input value={values.address} onChange={set("address")} maxLength={500} autoComplete="street-address" />, true, true)}
        {field("wantedBy", w.wantedBy, <DateField kind="date" min="today" value={values.wantedBy} locale={locale} onChange={(wantedBy) => setValues((v) => ({ ...v, wantedBy }))} />, true)}
        {field("notes", w.notes, <textarea rows={3} maxLength={2000} value={values.notes} onChange={set("notes")} placeholder={w.notesHint} />, true, true)}
      </div>
      {message && <p role="status" className={message.tone === "good" ? "studio-auth-ok" : "studio-auth-alert"}>{message.text}</p>}
      <button type="submit" className="studio-cta justify-self-start" disabled={busy}>
        {busy ? <><span className="studio-spinner" aria-hidden="true" />{w.sending}</> : w.send}
      </button>
    </form>
  );
}

/** One order request, for the client or for an OLIVED admin. */
export function OrderCard({ order, countries, showDesign = true, admin = false }: { order: DesignOrder; countries: Record<string, string>; showDesign?: boolean; admin?: boolean }) {
  const { m, locale } = useStudioI18n();
  const w = m.work;
  const date = (value: string) => new Date(value).toLocaleDateString(intlLocale(locale), { day: "numeric", month: "short", year: "numeric" });
  const t = order.design.template;
  return (
    <article className="wk-order card">
      <div className="wk-order-head">
        <div>
          {showDesign && (
            <Link href={admin ? `/studio/admin/designs/${order.design.id}` : `/studio/designs/${order.design.id}`} className="wk-order-name">
              {order.design.name}
            </Link>
          )}
          <p className="text-sm text-mid">
            {admin && order.organization ? <><strong>{order.organization.name}</strong> · </> : null}
            {t.variant.product.name}, {t.variant.name} · {fmt(w.versionShort, { n: order.version.number })}
          </p>
        </div>
        <OrderStatusPill status={order.status} />
      </div>
      <dl className="wk-order-facts">
        <div><dt>{w.quantity}</dt><dd>{plur(locale, w.units, order.quantity, { n: order.quantity.toLocaleString(intlLocale(locale)) })}</dd></div>
        <div><dt>{w.country}</dt><dd>{order.city}, {countries[order.country] ?? order.country}</dd></div>
        <div><dt>{w.incoterm}</dt><dd>{order.incoterm || w.incotermAdvice}</dd></div>
        {order.wantedBy && <div><dt>{w.wantedBy}</dt><dd>{date(order.wantedBy)}</dd></div>}
        {order.address && <div className="wk-wide"><dt>{w.address}</dt><dd>{order.address}</dd></div>}
      </dl>
      {order.notes && <p className="wk-order-notes">{order.notes}</p>}
      {order.staffNote && !admin && (
        <div className="wk-order-reply"><strong>{w.oliveNote}</strong><p>{order.staffNote}</p></div>
      )}
      <p className="text-xs text-mid">{fmt(w.requested, { date: date(order.createdAt) })} · {fmt(w.by, { name: order.createdBy.name })}{admin ? ` · ${order.createdBy.email}` : ""}</p>
      {order.status !== "CANCELLED" && (order.track || order.status === "CONFIRMED") && <TrackSteps track={order.track} />}
      {(admin || order.documents.length > 0 || order.status === "CONFIRMED") && <OrderPapers documents={order.documents} target={`label/${order.id}`} admin={admin} />}
      {admin && <div data-option="admin-orders"><AddOrderPaper target={`label/${order.id}`} /></div>}
      {!admin && (order.design.status === "APPROVED"
        ? <Link href={`/studio/designs/${order.design.id}/order?again=${order.id}`} className="btn btn-outline min-h-9 justify-self-start px-4 text-sm">{w.orderAgain}</Link>
        : <p className="text-xs text-mid">{w.orderLocked}</p>)}
      {admin && <div data-option="admin-orders"><AdminOrderControls order={order} /></div>}
      {admin && order.status !== "CANCELLED" && <div data-option="admin-orders"><AdminTrack target={`label/${order.id}`} track={order.track} email={order.createdBy.email} /></div>}
    </article>
  );
}

function AdminOrderControls({ order }: { order: DesignOrder }) {
  const { m } = useStudioI18n();
  const w = m.work;
  const router = useRouter();
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [note, setNote] = useState(order.staffNote ?? "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "good" | "bad"; text: string } | null>(null);

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    const result = await postJson(`/admin/orders/${order.id}/status`, { status, staffNote: note });
    setBusy(false);
    if (!result.ok) return setMessage({ tone: "bad", text: result.error });
    setMessage({ tone: "good", text: w.saved });
    router.refresh();
  }

  return (
    <form onSubmit={save} className="wk-admin-order">
      <div className="studio-segment" role="group">
        {(["RECEIVED", "CONFIRMED", "CANCELLED"] as const).map((s) => (
          <button key={s} type="button" aria-pressed={status === s} onClick={() => setStatus(s)}>{w.orderStatus[s]}</button>
        ))}
      </div>
      <label className="studio-auth-field">
        <span>{w.staffNote}<em className="studio-optional"> {w.optional}</em></span>
        <span className="studio-auth-input"><textarea rows={2} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} /></span>
      </label>
      <div className="flex items-center gap-3">
        <button type="submit" className="btn min-h-9 px-4 text-sm" disabled={busy}>{busy ? m.common.saving : w.save}</button>
        {message && <span role="status" className={message.tone === "good" ? "text-sm text-success" : "text-sm text-danger"}>{message.text}</span>}
      </div>
    </form>
  );
}
