"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { SiteCopy } from "@/content/copy";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { DETAIL_MAX, newRequestId, submitEnquiry, validateEnquiry, type EnquiryPayload, type FieldErrors } from "@/lib/enquiry";
import { useSubmitType } from "@/lib/use-ready";

type FormText = Dictionary["form"];
type BoxText = SiteCopy["sampleBox"];
type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; message: string };
type Errors = FieldErrors & { products?: string; purpose?: string; futureVolume?: string };

/**
 * The sample box form: the buyer ticks the oils to compare, then gives the quantity they expect to
 * buy later and who they are. It reaches the sales team as a "Request a Sample" enquiry whose
 * products start with "Sample box:" (in English, like the other enquiries). Nothing is priced here:
 * the team confirms the box, any cost and the delivery by email.
 */
export function SampleBox({
  oils,
  t,
  b,
  quantity,
}: {
  /** value: the English name the sales team reads; label: the name in the page's language. */
  oils: { value: string; label: string }[];
  t: FormText;
  b: BoxText;
  quantity: { label: string; placeholder: string };
}) {
  const submitType = useSubmitType();
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const openedAt = useRef(0);
  const requestId = useRef<string | undefined>(undefined);
  useEffect(() => {
    openedAt.current = Date.now();
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const str = (k: string) => String(data.get(k) ?? "").trim();
    const chosen = data.getAll("oil").map(String);
    const purpose = str("purpose");
    const futureVolume = str("futureVolume");
    requestId.current ??= newRequestId();
    const payload: EnquiryPayload = {
      source: "contact",
      interests: ["sample"],
      fullName: str("fullName"),
      company: str("company"),
      email: str("email"),
      country: str("country"),
      details: {
        products: `Sample box: ${chosen.join("; ")}`.slice(0, DETAIL_MAX),
        destination: str("country"),
        ...(purpose && { purpose }),
        ...(futureVolume && { futureVolume }),
      },
      requestId: requestId.current,
      website: str("hp_ref_x7"),
      fillMs: openedAt.current ? Date.now() - openedAt.current : undefined,
    };
    const clientErrors: Errors = validateEnquiry(payload, t.errors);
    if (chosen.length === 0) clientErrors.products = b.chooseError;
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      const first = Object.keys(clientErrors)[0];
      form.querySelector<HTMLElement>(first === "products" ? '[name="oil"]' : `[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    setStatus({ kind: "sending" });
    const result = await submitEnquiry(payload);
    if (result.ok) {
      form.reset();
      requestId.current = undefined;
      setStatus({ kind: "sent" });
      return;
    }
    const translated: Errors = {};
    for (const key of Object.keys(result.fields) as (keyof FieldErrors)[]) {
      translated[key] = key in t.errors ? t.errors[key as keyof FormText["errors"]] : result.fields[key];
    }
    setErrors(translated);
    setStatus({
      kind: "error",
      message: Object.keys(translated).length > 0 ? t.errors.server : result.rateLimited ? t.errors.rateLimit : t.errors.network,
    });
  }

  if (status.kind === "sent") {
    return (
      <div className="ux-sample-done" role="status">
        <p className="ux-sample-done-title">{t.thanks}</p>
        <p>{b.done}</p>
      </div>
    );
  }

  const error = (name: keyof Errors) =>
    errors[name] && (
      <p id={id(`${name}-error`)} className="ux-sample-error">
        {errors[name]}
      </p>
    );
  const field = (name: keyof Errors, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="ux-sample-field">
      <label htmlFor={id(name)}>{label}</label>
      <input
        id={id(name)}
        name={name}
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={errors[name] ? id(`${name}-error`) : undefined}
        {...props}
      />
      {error(name)}
    </div>
  );

  return (
    <form className="ux-sample ux-lead" onSubmit={onSubmit} noValidate>
      <fieldset className="ux-box-oils" aria-describedby={errors.products ? id("products-error") : undefined}>
        <legend>{b.choose}</legend>
        <div className="ux-box-list">
          {oils.map((o) => (
            <label key={o.value}>
              <input type="checkbox" name="oil" value={o.value} aria-invalid={errors.products ? true : undefined} /> <span>{o.label}</span>
            </label>
          ))}
        </div>
        {error("products")}
      </fieldset>
      {field("fullName", t.fullName, { placeholder: t.fullNamePlaceholder, autoComplete: "name" })}
      {field("company", t.company, { placeholder: t.companyPlaceholder, autoComplete: "organization" })}
      {field("email", t.email, { type: "email", placeholder: t.emailPlaceholder, autoComplete: "email" })}
      {field("country", t.country, { placeholder: t.countryPlaceholder, autoComplete: "country-name" })}
      <div className="ux-lead-wide">{field("futureVolume", quantity.label, { placeholder: quantity.placeholder, maxLength: 80 })}</div>
      <div className="ux-lead-wide">{field("purpose", b.purpose, { placeholder: b.purposePlaceholder, maxLength: 200 })}</div>
      {/* Left empty by people; bots fill it. */}
      <input type="text" name="hp_ref_x7" tabIndex={-1} autoComplete="off" aria-hidden="true" className="ux-sample-trap" />
      <div className="ux-sample-actions">
        <button type={submitType} className="ux-button ux-button-primary" disabled={status.kind === "sending"}>
          {status.kind === "sending" ? t.sending : b.submit} <span aria-hidden="true">→</span>
        </button>
        {status.kind === "error" && (
          <p className="ux-sample-error" role="alert">
            {status.message}
          </p>
        )}
      </div>
    </form>
  );
}
