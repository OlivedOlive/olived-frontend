"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { DateField } from "@/components/DateField";
import type { SiteCopy } from "@/content/copy";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { DETAIL_MAX, newRequestId, SPEC_ACCEPT, specType, submitEnquiry, uploadFile, validateEnquiry, type DetailKey, type EnquiryPayload, type FieldErrors } from "@/lib/enquiry";
import { useSubmitType } from "@/lib/use-ready";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; reference?: string } | { kind: "error"; message: string };

const INCOTERMS = ["EXW", "FCA", "FOB", "CFR", "CIF", "DAP"];
/** The answers sent as labelled lines (olived-backend enquiry-details.ts, "tender"). */
const DETAILS = ["tenderRef", "offerBy", "products", "destination", "incoterm", "certificates"] as const satisfies readonly DetailKey[];

/**
 * A supermarket or an importer sends its specification: the file, or a few words, with what the team needs to answer.
 * The file goes first (uploadFile), then the enquiry that names it. Answers stay in the form when the sending fails.
 */
export function TenderForm({ locale, t, q, c }: { locale: string; t: Dictionary["form"]; q: SiteCopy["quote"]; c: SiteCopy["topics"]["tender"] }) {
  const submitType = useSubmitType();
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const [offerBy, setOfferBy] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [file, setFile] = useState<File | null>(null);
  const openedAt = useRef(0);
  const requestId = useRef<string | undefined>(undefined);
  const uploaded = useRef<{ file: File; token: string } | null>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    openedAt.current = Date.now();
  }, []);
  useEffect(() => {
    if (status.kind === "sent") doneRef.current?.focus();
  }, [status.kind]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status.kind === "sending") return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const str = (k: string) => String(data.get(k) ?? "").trim();
    requestId.current ??= newRequestId();
    const payload: EnquiryPayload = {
      source: "tender",
      interests: ["tender"],
      fullName: str("fullName"),
      company: str("company"),
      email: str("email"),
      country: str("country"),
      volume: str("volume"),
      message: str("message"),
      details: Object.fromEntries(DETAILS.map((k) => [k, str(k)] as const).filter(([, v]) => v)),
      requestId: requestId.current,
      website: str("hp_ref_x7"),
      fillMs: openedAt.current ? Date.now() - openedAt.current : undefined,
    };
    const found = validateEnquiry(payload, t.errors);
    if (!file && !payload.message) found.artwork = c.missing;
    if (Object.keys(found).length > 0) {
      setErrors(found);
      form.querySelector<HTMLElement>(`[name="${Object.keys(found)[0] === "artwork" ? "specification" : Object.keys(found)[0]}"]`)?.focus();
      return;
    }
    setErrors({});
    setStatus({ kind: "sending" });

    if (file) {
      if (uploaded.current?.file !== file) {
        const sent = await uploadFile(file, specType(file));
        if (!sent.ok) {
          if (sent.reason === "file") setErrors({ artwork: c.fileError });
          setStatus({ kind: "error", message: sent.reason === "file" ? t.errors.server : sent.reason === "rateLimit" ? t.errors.rateLimit : t.errors.network });
          return;
        }
        uploaded.current = { file, token: sent.token };
      }
      payload.artworkToken = uploaded.current.token;
    }

    const result = await submitEnquiry(payload);
    if (result.ok) {
      setStatus({ kind: "sent", reference: result.reference });
      return;
    }
    const translated: FieldErrors = {};
    for (const key of Object.keys(result.fields) as (keyof FieldErrors)[]) {
      if (key === "artwork" || key === "artworkToken") {
        translated.artwork = c.fileError;
        // The receipt is no longer good: the file is sent again with the next try.
        uploaded.current = null;
      } else if (key in t.errors) translated[key] = t.errors[key as keyof Dictionary["form"]["errors"]];
    }
    setErrors(translated);
    setStatus({ kind: "error", message: Object.keys(translated).length > 0 ? t.errors.server : result.rateLimited ? t.errors.rateLimit : t.errors.network });
  }

  if (status.kind === "sent") {
    return (
      <div ref={doneRef} tabIndex={-1} className="ux-sample-done outline-none" role="status">
        <p className="ux-sample-done-title">{t.thanks}</p>
        <p>{c.done}</p>
        {status.reference && <p>{q.reference}: <strong dir="ltr">{status.reference}</strong></p>}
      </div>
    );
  }

  const error = (name: keyof FieldErrors) => errors[name] && <p id={id(`${name}-error`)} className="ux-sample-error">{errors[name]}</p>;
  const described = (name: keyof FieldErrors) => (errors[name] ? { "aria-invalid": true, "aria-describedby": id(`${name}-error`) } : {});
  const row = (name: string, label: string, control: ReactNode, wide = false) => (
    <div className={`ux-sample-field${wide ? " tender-wide" : ""}`}>
      <label htmlFor={id(name)}>{label}</label>
      {control}
      {error(name as keyof FieldErrors)}
    </div>
  );
  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) =>
    row(name, label, <input id={id(name)} name={name} maxLength={DETAIL_MAX} {...described(name as keyof FieldErrors)} {...props} />);

  return (
    <form className="ux-sample ux-lead tender-form" onSubmit={onSubmit} noValidate>
      <div className="tender-file tender-wide">
        {/* The browser's own file button speaks the browser's language, not the page's. */}
        <label data-chosen={Boolean(file)}>
          <input
            type="file" name="specification" className="sr-only" accept={SPEC_ACCEPT}
            aria-invalid={errors.artwork ? true : undefined}
            aria-describedby={`${id("hint")}${errors.artwork ? ` ${id("artwork-error")}` : ""}`}
            onChange={(e) => {
              const chosen = e.target.files?.[0] ?? null;
              const good = !chosen || Boolean(specType(chosen));
              setFile(good ? chosen : null);
              setErrors((all) => ({ ...all, artwork: good ? undefined : c.fileError }));
              if (!good) e.target.value = "";
            }}
          />
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={file ? "M5 12.500l4.200 4.200L19 7" : "M12 16V4M7 9l5-5 5 5M4 20h16"} /></svg>
          <strong dir="auto">{file ? file.name : c.file}</strong>
          <small id={id("hint")}>{c.fileHint}</small>
        </label>
        {error("artwork")}
      </div>
      {field("tenderRef", c.ref, { placeholder: c.refPlaceholder })}
      {row("offerBy", c.offerBy, <DateField kind="date" id={id("offerBy")} name="offerBy" value={offerBy} onChange={setOfferBy} locale={locale} min="today" />)}
      {field("products", c.oils, { placeholder: c.oilsPlaceholder })}
      {field("volume", q.quantity, { placeholder: q.orderSizePlaceholder, maxLength: 80 })}
      {field("destination", t.destinationCountry, { placeholder: t.countryPlaceholder })}
      {row("incoterm", q.deliveryTerms, (
        <select id={id("incoterm")} name="incoterm" defaultValue="">
          <option value="">{t.selectOption}</option>
          {INCOTERMS.map((x) => <option key={x} value={x}>{x}</option>)}
        </select>
      ))}
      {row("certificates", c.certificates, <input id={id("certificates")} name="certificates" maxLength={DETAIL_MAX} placeholder={c.certificatesPlaceholder} />, true)}
      {row("message", t.message, <textarea id={id("message")} name="message" rows={4} maxLength={4000} {...described("message")} />, true)}
      {field("fullName", t.fullName, { placeholder: t.fullNamePlaceholder, autoComplete: "name", maxLength: 120, "aria-required": true })}
      {field("company", t.company, { placeholder: t.companyPlaceholder, autoComplete: "organization", maxLength: 160, "aria-required": true })}
      {field("email", t.email, { type: "email", placeholder: t.emailPlaceholder, autoComplete: "email", maxLength: 254, "aria-required": true })}
      {field("country", t.country, { placeholder: t.countryPlaceholder, autoComplete: "country-name", maxLength: 120, "aria-required": true })}
      {/* Left empty by people; bots fill it. */}
      <input type="text" name="hp_ref_x7" tabIndex={-1} autoComplete="off" aria-hidden="true" className="ux-sample-trap" />
      <div className="ux-sample-actions">
        <button type={submitType} className="ux-button ux-button-primary" disabled={status.kind === "sending"}>
          {status.kind === "sending" ? t.sending : c.submit} <span aria-hidden="true">→</span>
        </button>
        {status.kind === "error" && <p className="ux-sample-error" role="alert">{status.message}</p>}
      </div>
    </form>
  );
}
