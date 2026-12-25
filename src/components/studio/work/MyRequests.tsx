"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { localizeHref } from "@/i18n/config";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { fmt, intlLocale, rich } from "@/lib/studio/i18n/format";
import { digits, useLinkedCode } from "@/lib/studio/linked-code";
import { postJson } from "@/lib/studio/post";
import type { MyRequest } from "@/lib/studio/types";
import { OrderPapers } from "./OrderPapers";
import { TrackSteps } from "./TrackSteps";

const TONE: Record<MyRequest["state"], string> = { RECEIVED: "wk-pill-gold", ANSWERED: "wk-pill-ok", ORDER: "wk-pill-ok", CLOSED: "wk-pill-off" };

/** One request sent from the website, with its steps once it is an order or a sample on its way. */
export function RequestCard({ request }: { request: MyRequest }) {
  const { m, locale } = useStudioI18n();
  const t = m.work.mine;
  const kinds = Array.isArray(request.interests) ? request.interests.map(String) : [];
  const names = kinds.map((k) => (k in t.kinds ? t.kinds[k as keyof typeof t.kinds] : t.kinds.general));
  const date = new Date(request.receivedAt).toLocaleDateString(intlLocale(locale), { day: "numeric", month: "short", year: "numeric" });
  const order = request.state === "ORDER";
  const what = [request.volume, request.format].filter(Boolean).join(" · ");
  const again = new URLSearchParams({ ...(kinds[0] && { interest: kinds[0] }), topic: `${m.work.orderAgain} · ${request.reference}` });
  return (
    <article className="wk-request card">
      <div className="wk-order-head">
        <div>
          <h3 className="wk-order-name">{[...new Set(names)].join(", ") || t.kinds.general}</h3>
          <p className="text-sm text-mid">{fmt(t.received, { date })} · {t.reference} <span dir="ltr" className="wk-code">{request.reference}</span></p>
        </div>
        <span className={`wk-pill ${TONE[request.state]}`}>{t.state[request.state]}</span>
      </div>
      {what && <p className="text-sm"><span className="text-mid">{t.quantity}:</span> {what}</p>}
      {request.message && (
        <details className="wk-more"><summary>{t.details}</summary><p className="wk-order-notes">{request.message}</p></details>
      )}
      {(request.track || order) && request.state !== "CLOSED" && <TrackSteps track={request.track} sample={request.sample} />}
      {request.track && request.track.documents.length > 0 && <OrderPapers documents={request.track.documents} target={`request/${request.id}`} admin={false} />}
      {/* The website is a different root layout: a plain link, so the page loads in full. */}
      {order && <a href={`${localizeHref(locale, "/contact")}?${again}#enquiry`} className="btn btn-outline min-h-9 justify-self-start px-4 text-sm">{m.work.orderAgain}</a>}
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
