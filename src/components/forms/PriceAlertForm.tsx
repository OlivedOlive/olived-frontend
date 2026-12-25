"use client";

import { useId, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { Choices } from "@/components/site/ContainerPlanner";
import type { SiteCopy } from "@/content/copy";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { askAlert, askStopLink, confirmAlert, stopAlert, type AlertDirection } from "@/lib/price-alerts";
import { useSubmitType } from "@/lib/use-ready";

const LIMITS = ["3", "5", "10"] as const;
const onHash = (run: () => void) => {
  window.addEventListener("hashchange", run);
  return () => window.removeEventListener("hashchange", run);
};

/**
 * The price alert: the form, and the two steps an email leads to (#confirm=…, #stop=…). Those wait for a
 * click, because mail programs open links by themselves to check them.
 */
export function PriceAlertForm({ l, t, locale }: { l: SiteCopy["priceAlert"]; t: Dictionary["form"]; locale: string }) {
  const submitType = useSubmitType();
  const id = useId();
  const hash = useSyncExternalStore(onHash, () => window.location.hash, () => "");
  const link = /^#(confirm|stop)=([\w-]{43})$/.exec(hash);
  const [direction, setDirection] = useState<AlertDirection>("any");
  const [percent, setPercent] = useState<(typeof LIMITS)[number]>("5");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<"sent" | "confirmed" | "stopSent" | "stopped" | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  /** The alert just started here: it can be cancelled at once. */
  const [started, setStarted] = useState("");
  const [error, setError] = useState<{ text: string; field?: boolean } | null>(null);
  const number = new Intl.NumberFormat(locale, { style: "percent" });

  async function send(e?: FormEvent<HTMLFormElement>) {
    e?.preventDefault();
    const form = formRef.current!;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError({ text: t.errors.email, field: true });
      form.querySelector<HTMLElement>('[name="email"]')?.focus();
      return;
    }
    setBusy(true);
    setError(null);
    // Sent by the form: a new alert. By the other button: the link to cancel.
    const result = !e ? await askStopLink({ email, locale }) : await askAlert({ email, locale, direction, percent: Number(percent), website: String(data.get("hp_ref_x7") ?? "") });
    setBusy(false);
    if (result === "ok") setDone(e ? "sent" : "stopSent");
    else setError(result === "refused" ? { text: t.errors.email, field: true } : { text: result === "busy" ? t.errors.rateLimit : l.failed });
  }

  async function follow(step: string, token: string) {
    setBusy(true);
    setError(null);
    const result = await (step === "confirm" ? confirmAlert(token) : stopAlert(token));
    setBusy(false);
    if (result !== "ok") return setError({ text: result === "refused" ? l.expired : l.failed });
    setDone(step === "confirm" ? "confirmed" : "stopped");
    setStarted(step === "confirm" ? token : "");
    // The secret of the link does not stay in the address.
    history.replaceState(null, "", window.location.pathname);
  }

  if (done) {
    const [title, text] = { sent: [l.sent, l.sentText], confirmed: [l.confirmed, l.confirmedText], stopSent: [l.sent, l.stopSentText], stopped: [l.stopped, l.stoppedText] }[done];
    return (
      <div className="ux-sample-done">
        <div role="status">
          <p className="ux-sample-done-title">{title}</p>
          <p>{text}</p>
        </div>
        {done === "confirmed" && started && (
          <button type="button" className="ux-button ux-button-secondary" disabled={busy} onClick={() => follow("stop", started)}>
            {busy ? t.sending : l.stop}
          </button>
        )}
        {error && <p className="ux-sample-error" role="alert">{error.text}</p>}
      </div>
    );
  }
  if (link) {
    const [, step, token] = link as unknown as [string, string, string];
    return (
      <div className="ux-sample-done">
        <p className="ux-sample-done-title">{step === "confirm" ? l.confirmTitle : l.stopTitle}</p>
        <button type="button" className="ux-button ux-button-primary" disabled={busy} onClick={() => follow(step, token)}>
          {busy ? t.sending : step === "confirm" ? l.confirm : l.stop} <span aria-hidden="true">→</span>
        </button>
        {error && <p className="ux-sample-error" role="alert">{error.text}</p>}
      </div>
    );
  }
  return (
    <form ref={formRef} className="ux-sample alert-form" onSubmit={send} noValidate>
      <Choices<AlertDirection> name={`${id}-direction`} legend={l.direction} options={(["any", "up", "down"] as const).map((v) => ({ value: v, label: l.directions[v] }))} value={direction} onChange={setDirection} />
      <Choices name={`${id}-percent`} legend={l.percent} options={LIMITS.map((v) => ({ value: v, label: number.format(Number(v) / 100) }))} value={percent} onChange={setPercent} />
      <div className="ux-sample-field">
        <label htmlFor={`${id}-email`}>{t.email}</label>
        <input id={`${id}-email`} name="email" type="email" autoComplete="email" maxLength={254} placeholder={t.emailPlaceholder} {...(error?.field && { "aria-invalid": true, "aria-describedby": `${id}-error` })} />
      </div>
      {/* Left empty by people; bots fill it. */}
      <input type="text" name="hp_ref_x7" tabIndex={-1} autoComplete="off" aria-hidden="true" className="ux-sample-trap" />
      <div className="ux-sample-actions">
        <button type={submitType} className="ux-button ux-button-primary" disabled={busy}>
          {busy ? t.sending : l.submit} <span aria-hidden="true">→</span>
        </button>
        <button type="button" className="ux-button ux-button-secondary" disabled={busy} onClick={() => send()}>
          {l.stop}
        </button>
        <p className="ux-lead-privacy">{l.privacy}</p>
        {error && <p id={`${id}-error`} className="ux-sample-error" role="alert">{error.text}</p>}
      </div>
    </form>
  );
}
