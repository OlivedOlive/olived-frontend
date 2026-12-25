"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { newRequestId, submitEnquiry, validateEnquiry, type EnquiryPayload, type FieldErrors } from "@/lib/enquiry";
import { useSubmitType } from "@/lib/use-ready";

type FormText = Dictionary["form"];
type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; mailed: boolean } | { kind: "error"; message: string };

/**
 * The short sample form of a product page: the product is known, so the buyer gives only the
 * country, the quantity they expect to buy later and who they are. It reaches the sales team as a
 * "Request a Sample" enquiry naming the product (in English, like the other enquiries).
 */
export function SampleRequest({
  product,
  t,
  response,
  labels,
}: {
  /** The product as the sales team should read it, e.g. "ORZETA Sun". */
  product: string;
  t: FormText;
  /** What the team commits to about answering (common.response). */
  response: string;
  labels: { quantity: string; quantityPlaceholder: string; submit: string };
}) {
  const submitType = useSubmitType();
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const [errors, setErrors] = useState<FieldErrors>({});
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
    const futureVolume = str("futureVolume");
    // The same id until the enquiry is accepted: a retry is not saved twice.
    requestId.current ??= newRequestId();
    const payload: EnquiryPayload = {
      source: "contact",
      interests: ["sample"],
      fullName: str("fullName"),
      company: str("company"),
      email: str("email"),
      country: str("country"),
      details: { products: product, ...(futureVolume && { futureVolume }) },
      requestId: requestId.current,
      website: str("hp_ref_x7"),
      fillMs: openedAt.current ? Date.now() - openedAt.current : undefined,
    };
    const clientErrors = validateEnquiry(payload, t.errors);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      form.querySelector<HTMLElement>(`[name="${Object.keys(clientErrors)[0]}"]`)?.focus();
      return;
    }
    setErrors({});
    setStatus({ kind: "sending" });
    const result = await submitEnquiry(payload);
    if (result.ok) {
      form.reset();
      requestId.current = undefined;
      setStatus({ kind: "sent", mailed: result.mailed });
      return;
    }
    const translated: FieldErrors = {};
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
        <p>{status.mailed ? response : t.thanksTextPending}</p>
        <button type="button" className="ux-button ux-button-secondary" onClick={() => setStatus({ kind: "idle" })}>
          {t.another}
        </button>
      </div>
    );
  }

  const field = (name: keyof EnquiryPayload | "futureVolume", label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="ux-sample-field">
      <label htmlFor={id(name)}>{label}</label>
      <input
        id={id(name)}
        name={name}
        aria-invalid={errors[name as keyof FieldErrors] ? true : undefined}
        aria-describedby={errors[name as keyof FieldErrors] ? id(`${name}-error`) : undefined}
        {...props}
      />
      {errors[name as keyof FieldErrors] && (
        <p id={id(`${name}-error`)} className="ux-sample-error">
          {errors[name as keyof FieldErrors]}
        </p>
      )}
    </div>
  );

  return (
    <form className="ux-sample" onSubmit={onSubmit} noValidate>
      {field("futureVolume", labels.quantity, { placeholder: labels.quantityPlaceholder, maxLength: 80 })}
      {field("country", t.country, { placeholder: t.countryPlaceholder, autoComplete: "country-name" })}
      {field("fullName", t.fullName, { placeholder: t.fullNamePlaceholder, autoComplete: "name" })}
      {field("company", t.company, { placeholder: t.companyPlaceholder, autoComplete: "organization" })}
      {field("email", t.email, { type: "email", placeholder: t.emailPlaceholder, autoComplete: "email" })}
      {/* Left empty by people; bots fill it. */}
      <input type="text" name="hp_ref_x7" tabIndex={-1} autoComplete="off" aria-hidden="true" className="ux-sample-trap" />
      <div className="ux-sample-actions">
        <button type={submitType} className="ux-button ux-button-primary" disabled={status.kind === "sending"}>
          {status.kind === "sending" ? t.sending : labels.submit} <span aria-hidden="true">→</span>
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
