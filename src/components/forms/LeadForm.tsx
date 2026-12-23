"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { SiteCopy } from "@/content/copy";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { newRequestId, submitEnquiry, validateEnquiry, type EnquiryPayload, type FieldErrors } from "@/lib/enquiry";

type FormText = Dictionary["form"];
type LeadText = SiteCopy["leads"]["form"];
type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; message: string };
type Errors = FieldErrors & { consent?: string; fair?: string; meetingDay?: string };

const INTEREST = { harvest: "harvestReport", newsletter: "newsletter", fair: "meeting" } as const;

/**
 * The short form of the buyer-lead pages: the harvest report, the buyer newsletter and a meeting at
 * a trade fair. Name, company, email and country, then the consent to receive emails (report,
 * newsletter) or the fair and the preferred day (meeting). It reaches the sales team as an enquiry
 * (olived-backend enquiry-schema.ts: sources harvest, newsletter and fair).
 */
export function LeadForm({
  kind,
  t,
  l,
  submit,
  done,
  fairs = [],
}: {
  kind: keyof typeof INTEREST;
  t: FormText;
  l: LeadText;
  submit: string;
  /** Shown once the request is saved. */
  done: string;
  /** The fairs to choose from (kind "fair"): the value is the English name the team reads. */
  fairs?: { value: string; label: string }[];
}) {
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
    const fair = str("fair");
    const meetingDay = str("meetingDay");
    const consent = data.get("consent") === "yes";
    requestId.current ??= newRequestId();
    const payload: EnquiryPayload = {
      source: kind,
      interests: [INTEREST[kind]],
      fullName: str("fullName"),
      company: str("company"),
      email: str("email"),
      country: str("country"),
      details:
        kind === "fair"
          ? { ...(fair && { fair }), ...(meetingDay && { meetingDay }) }
          : consent ? { consent: "Yes, agreed on the website form" } : {},
      requestId: requestId.current,
      website: str("hp_ref_x7"),
      fillMs: openedAt.current ? Date.now() - openedAt.current : undefined,
    };
    const clientErrors: Errors = validateEnquiry(payload, t.errors);
    if (kind === "fair" && !fair) clientErrors.fair = l.fairError;
    if (kind !== "fair" && !consent) clientErrors.consent = l.consentError;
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
      setStatus({ kind: "sent" });
      return;
    }
    const own: Record<string, string> = { consent: l.consentError, fair: l.fairError };
    const translated: Errors = {};
    for (const key of Object.keys(result.fields) as (keyof Errors)[]) {
      translated[key] = own[key] ?? (key in t.errors ? t.errors[key as keyof FormText["errors"]] : result.fields[key as keyof FieldErrors]);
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
        <p>{done}</p>
      </div>
    );
  }

  const error = (name: keyof Errors) =>
    errors[name] && (
      <p id={id(`${name}-error`)} className="ux-sample-error">
        {errors[name]}
      </p>
    );
  const described = (name: keyof Errors) => (errors[name] ? { "aria-invalid": true, "aria-describedby": id(`${name}-error`) } : {});
  const field = (name: keyof Errors, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="ux-sample-field">
      <label htmlFor={id(name)}>{label}</label>
      <input id={id(name)} name={name} {...described(name)} {...props} />
      {error(name)}
    </div>
  );

  return (
    <form className="ux-sample ux-lead" onSubmit={onSubmit} noValidate>
      {kind === "fair" && (
        <div className="ux-sample-field">
          <label htmlFor={id("fair")}>{l.fair}</label>
          <select id={id("fair")} name="fair" defaultValue="" {...described("fair")}>
            <option value="" disabled>
              {l.fairPlaceholder}
            </option>
            {fairs.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
          {error("fair")}
        </div>
      )}
      {field("fullName", t.fullName, { placeholder: t.fullNamePlaceholder, autoComplete: "name" })}
      {field("company", t.company, { placeholder: t.companyPlaceholder, autoComplete: "organization" })}
      {field("email", t.email, { type: "email", placeholder: t.emailPlaceholder, autoComplete: "email" })}
      {field("country", t.country, { placeholder: t.countryPlaceholder, autoComplete: "country-name" })}
      {kind === "fair" && <div className="ux-lead-wide">{field("meetingDay", l.meetingDay, { placeholder: l.meetingDayPlaceholder, maxLength: 120 })}</div>}
      {kind !== "fair" && (
        <div className="ux-lead-consent">
          <label>
            <input type="checkbox" name="consent" value="yes" {...described("consent")} /> <span>{l.consent}</span>
          </label>
          {error("consent")}
        </div>
      )}
      {/* Left empty by people; bots fill it. */}
      <input type="text" name="hp_ref_x7" tabIndex={-1} autoComplete="off" aria-hidden="true" className="ux-sample-trap" />
      <div className="ux-sample-actions">
        <button type="submit" className="ux-button ux-button-primary" disabled={status.kind === "sending"}>
          {status.kind === "sending" ? t.sending : submit} <span aria-hidden="true">→</span>
        </button>
        <p className="ux-lead-privacy">{l.privacy}</p>
        {status.kind === "error" && (
          <p className="ux-sample-error" role="alert">
            {status.message}
          </p>
        )}
      </div>
    </form>
  );
}
