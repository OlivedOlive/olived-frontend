"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { CopyButton } from "@/components/CopyButton";
import { localizeHref } from "@/i18n/config";
import { site } from "@/lib/site";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { fmt, intlLocale, rich } from "@/lib/studio/i18n/format";
import { digits, useLinkedCode } from "@/lib/studio/linked-code";
import { postJson } from "@/lib/studio/post";
import type { Messages } from "@/lib/studio/i18n/messages/en";
import type { RequestView } from "@/lib/studio/request-view";
import type { MyRequest } from "@/lib/studio/types";
import { OrderPapers } from "./OrderPapers";
import { TrackSteps } from "./TrackSteps";

const TONE: Record<MyRequest["state"], string> = { RECEIVED: "wk-pill-gold", ANSWERED: "wk-pill-ok", ORDER: "wk-pill-ok", CLOSED: "wk-pill-off" };

/** From the sending to the order, before OLIVED sets the steps of the delivery. */
function RequestSteps({ request }: { request: MyRequest }) {
  const { m } = useStudioI18n();
  const t = m.work.mine;
  const kinds = kindsOf(request);
  const answered = request.state === "ANSWERED";
  const last = request.sample ? t.steps.SHIPPED : kinds.some((k) => ORDER_KINDS.has(k)) ? t.state.ORDER : null;
  const steps = [t.state.RECEIVED, t.state.ANSWERED, ...(last ? [last] : [])];
  return (
    <ol className="wk-steps" aria-label={t.stepsLabel}>
      {steps.map((name, i) => {
        const now = i === (answered ? 1 : 0);
        return (
          <li key={name} data-state={now ? "now" : i === 0 ? "done" : "next"} aria-current={now ? "step" : undefined}>
            <strong>{name}</strong>
          </li>
        );
      })}
    </ol>
  );
}

const ORDER_KINDS = new Set(["bulk", "packaged", "privateLabel", "distributor", "tender"]);
const kindsOf = (request: MyRequest) => (Array.isArray(request.interests) ? request.interests.map(String) : []);
const kindNames = (request: MyRequest, t: Messages["work"]["mine"]) =>
  [...new Set(kindsOf(request).map((k) => (k in t.kinds ? t.kinds[k as keyof typeof t.kinds] : t.kinds.general)))].join(", ") || t.kinds.general;

type Shown = { request: MyRequest; view: RequestView };

/** The website requests, with a search by reference, product or country when there are several. */
export function RequestList({ list }: { list: Shown[] }) {
  const { m } = useStudioI18n();
  const t = m.work.mine;
  const [text, setText] = useState("");
  const wanted = text.trim().toLowerCase();
  const found = list.filter(({ request, view }) =>
    [request.reference, kindNames(request, t), request.words, ...(view.order?.rows.flat() ?? []), ...view.facts.map((f) => f.value)].join("\n").toLowerCase().includes(wanted));
  return (
    <>
      {list.length > 1 && (
        <label className="wk-find">
          <span className="sr-only">{t.find}</span>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
          <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={t.find} />
        </label>
      )}
      {found.map((r) => <RequestCard key={r.request.id} {...r} />)}
      {!found.length && <p className="card text-mid" role="status">{fmt(t.notFound, { text: text.trim() })}</p>}
    </>
  );
}

/** One request sent from the website: how far it is, what was asked, and the reference to give to OLIVED. */
function RequestCard({ request, view }: Shown) {
  const { m, locale } = useStudioI18n();
  const t = m.work.mine;
  const { reference, state, track, words } = request;
  const date = new Date(request.receivedAt).toLocaleDateString(intlLocale(locale), { day: "numeric", month: "long", year: "numeric" });
  const order = state === "ORDER";
  const kind = kindsOf(request)[0];
  const again = new URLSearchParams({ ...(kind && { interest: kind }), topic: `${m.work.orderAgain} · ${reference}` });
  const hello = encodeURIComponent(fmt(t.askText, { reference }));
  return (
    <article className="wk-request card" aria-label={reference}>
      <div className="wk-order-head">
        <div>
          <h3 className="wk-request-name">{kindNames(request, t)}</h3>
          <p className="text-sm text-mid">{fmt(t.received, { date })}</p>
        </div>
        <span className={`wk-pill ${TONE[state]}`}>{t.state[state]}</span>
      </div>

      {state === "CLOSED" ? <p className="wk-next">{t.next.CLOSED}</p>
        : track || order ? <TrackSteps track={track} sample={request.sample} />
        : (
          <div className="wk-track">
            <RequestSteps request={request} />
            <p className="wk-next"><strong>{view.nextTitle}</strong> {t.next[state === "ANSWERED" ? "ANSWERED" : "RECEIVED"]}</p>
          </div>
        )}

      <div className="wk-request-body">
        <div className="wk-request-main">
          {view.order && (
            <section>
              <h4 className="wk-label">{view.order.title}</h4>
              <table className="wk-items">
                <thead><tr>{view.order.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
                <tbody>
                  {view.order.rows.map(([product, format, size, quantity], i) => (
                    <tr key={i}>
                      <th scope="row">{product}</th>
                      <td>{format}</td>
                      <td><bdi dir={/^\d/.test(size) ? "ltr" : undefined}>{size}</bdi></td>
                      <td>{quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {view.order.total && <p className="wk-items-total">{view.order.total}</p>}
            </section>
          )}
          {view.facts.length > 0 && (
            <dl className="wk-order-facts">
              {view.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd><bdi>{f.value}</bdi></dd></div>)}
            </dl>
          )}
          {words && (
            <section>
              <h4 className="wk-label">{t.details}</h4>
              <p className="wk-words" dir="auto">{words}</p>
            </section>
          )}
          {track && track.documents.length > 0 && <OrderPapers documents={track.documents} target={`request/${request.id}`} admin={false} />}
          {/* The website is a different root layout: a plain link, so the page loads in full. */}
          {order && <a href={`${localizeHref(locale, "/contact")}?${again}#enquiry`} className="btn btn-outline min-h-9 justify-self-start px-4 text-sm">{m.work.orderAgain}</a>}
        </div>
        <aside className="wk-ref">
          <h4 className="wk-label">{t.reference}</h4>
          <p className="wk-ref-code"><span dir="ltr" className="wk-code">{reference}</span></p>
          <CopyButton text={reference} copy={m.work.copyLink} copied={m.work.copied} className="wk-ref-copy" />
          <p className="text-sm text-mid">{t.referenceHint}</p>
          <p className="wk-ref-ask">
            <a href={`mailto:${site.email}?subject=${encodeURIComponent(`OLIVED · ${reference}`)}&body=${hello}`}>{t.email}</a>
            <a href={`${site.whatsappHref}?text=${hello}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          </p>
        </aside>
      </div>
    </article>
  );
}

/** Website requests are shown only to the owner of the address: a code is emailed to it, once. */
export function ConfirmEmail({ email }: { email: string }) {
  const { m } = useStudioI18n();
  const t = m.work.mine;
  const router = useRouter();
  // The email's button brings the code; what the person types replaces it.
  const linked = useLinkedCode();
  const [asked, setSent] = useState(false);
  const [typed, setCode] = useState<string | null>(null);
  const code = typed ?? linked;
  const sent = asked || Boolean(linked);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const address = <strong dir="ltr">{email}</strong>;

  async function ask() {
    setBusy(true);
    setError("");
    const result = await postJson("/orders/email-code");
    setBusy(false);
    if (!result.ok) return setError(result.error);
    setCode("");
    setSent(true);
  }

  async function confirm(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const result = await postJson("/orders/email-confirm", { code });
    setBusy(false);
    if (!result.ok) return setError(result.status === 400 ? t.wrongCode : result.error);
    router.refresh();
  }

  return (
    <section className="wk-confirm card">
      <h3 className="wk-order-name">{t.confirmTitle}</h3>
      <p className="text-sm text-mid" role={sent ? "status" : undefined}>{rich(sent ? t.codeSent : t.confirmLead, { email: address })}</p>
      {sent ? (
        <form onSubmit={confirm} className="wk-confirm-row">
          <label className="studio-auth-field">
            <span>{t.code}</span>
            <span className="studio-auth-input">
              <input name="code" dir="ltr" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={12} required value={code} onChange={(e) => setCode(digits(e.target.value))} />
            </span>
          </label>
          <button type="submit" className="btn min-h-11 px-5" disabled={busy || code.length !== 6}>{t.confirm}</button>
          <button type="button" className="wk-resend" disabled={busy} onClick={ask}>{t.resend}</button>
        </form>
      ) : (
        <button type="button" className="btn min-h-11 justify-self-start px-5" disabled={busy} onClick={ask}>{t.sendCode}</button>
      )}
      {error && <p role="alert" className="studio-auth-alert">{error}</p>}
    </section>
  );
}
