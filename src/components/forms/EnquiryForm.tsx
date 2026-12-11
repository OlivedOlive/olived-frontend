"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { ArrowRight } from "@/components/icons";
import type { Dictionary } from "@/i18n/dictionaries/en";
import {
  submitEnquiry,
  validateEnquiry,
  type EnquiryPayload,
  type EnquirySource,
  type FieldErrors,
  type Interest,
} from "@/lib/enquiry";
import { useBulkPrefill } from "./BulkPrefill";

type FormText = Dictionary["form"];
type OptionValue = keyof FormText["options"];

// Option values are sent to the backend in English, so the sales email reads the same
// whatever language the buyer used; only the visible labels are translated.
const VOLUME_RANGES: OptionValue[] = ["Under 5 MT", "5 – 20 MT", "20 – 100 MT", "100 – 500 MT", "500 MT +"];
const OIL_CATEGORIES: OptionValue[] = ["Extra Virgin Olive Oil", "Not sure yet"];
const ORGANIC_PREFERENCES: OptionValue[] = ["Conventional", "Organic", "No preference"];
// In the catalogue's order. The English values are what the backend receives.
const FORMATS: OptionValue[] = ["Carton Totes", "Food-Grade Drums", "IBC 1000L", "Flexitank", "Road Tanker", "Bulk Shipment", "Not sure yet"];

const BUTTON: Record<EnquirySource, string> = {
  home: "btn btn-gold",
  contact: "btn btn-primary",
  bulk: "btn btn-gold",
};

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; mailed: boolean; reference?: string } | { kind: "error"; message: string };

const noSubscribe = () => () => {};

/** The enquiry type named by a link to the contact page, if it is one of ours. */
function linkedInterest(search: string): Interest[] {
  const value = new URLSearchParams(search).get("interest");
  return value === "bulk" || value === "packaged" || value === "privateLabel" || value === "distributor" ? [value] : [];
}

/** One form, three variants — matching the three forms of the static site. */
/** Milliseconds since a moment (0: since 1970, that is the current time), read when the form is used. */
const msSince = (start: number) => Date.now() - start;

export function EnquiryForm({ source, t }: { source: EnquirySource; t: FormText }) {
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const onDark = source !== "contact";
  const prefill = useBulkPrefill();

  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  // Contact page: radio on home, checkboxes on contact.
  // Links from the section pages pre-select the enquiry type: /contact?interest=bulk. Until the
  // visitor ticks a box themselves (picked), the link's choice applies.
  const search = useSyncExternalStore(noSubscribe, () => window.location.search, () => "");
  const linked = linkedInterest(search);
  const [picked, setPicked] = useState<Interest[] | null>(null);
  const interests = picked ?? linked;
  const setInterests = (next: Interest[] | ((cur: Interest[]) => Interest[])) =>
    setPicked((cur) => (typeof next === "function" ? next(cur ?? linked) : next));
  const successRef = useRef<HTMLDivElement>(null);
  // When the form appeared, to tell a person (who takes a while) from a bot (which sends at once).
  const openedAt = useRef(0);
  useEffect(() => { openedAt.current = msSince(0); }, []);

  // ...and can start the message: ?topic=Sample request: Organic Extra Virgin Olive Oil.
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (source !== "contact") return;
    const topic = new URLSearchParams(window.location.search).get("topic")?.slice(0, 200);
    const message = formRef.current?.elements.namedItem("message");
    if (topic && message instanceof HTMLTextAreaElement && !message.value) message.value = `${topic}\n\n`;
  }, [source]);

  // The success panel is shorter than the form: bring it into view and announce it.
  useEffect(() => {
    if (status.kind !== "sent" || !successRef.current) return;
    successRef.current.scrollIntoView({ block: "center", behavior: "smooth" });
    successRef.current.focus({ preventScroll: true });
  }, [status.kind]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const str = (k: string) => String(data.get(k) ?? "").trim();

    const payload: EnquiryPayload = {
      source,
      fullName: str("fullName"),
      company: str("company"),
      email: str("email"),
      country: str("country"),
      volume: str("volume"),
      message: str("message"),
      // The trap field's name is one autofill does not know; the API still calls it "website".
      website: str("hp_ref_x7"),
      fillMs: openedAt.current ? msSince(openedAt.current) : undefined,
    };
    if (source === "home") {
      const choice = str("interest") as Interest | "";
      payload.interests = choice ? [choice] : [];
    }
    if (source === "contact") {
      payload.phone = str("phone");
      payload.interests = interests;
    }
    if (source === "bulk") {
      payload.oilCategory = str("oilCategory");
      payload.organicPreference = str("organicPreference");
      payload.format = str("format");
      payload.targetSpec = str("targetSpec");
    }

    const clientErrors = validateEnquiry(payload, t.errors);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      setStatus({ kind: "idle" });
      focusFirstError(form, clientErrors);
      return;
    }

    setErrors({});
    setStatus({ kind: "sending" });
    const result = await submitEnquiry(payload);

    if (result.ok) {
      form.reset();
      setInterests([]);
      prefill?.set({ oilCategory: "", organicPreference: "", format: "" });
      setStatus({ kind: "sent", mailed: result.mailed, reference: result.reference });
    } else {
      // The backend answers in English; show our own translated message for each flagged field.
      const translated: FieldErrors = {};
      for (const key of Object.keys(result.fields) as (keyof FieldErrors)[]) {
        translated[key] = key in t.errors ? t.errors[key as keyof FormText["errors"]] : result.fields[key];
      }
      setErrors(translated);
      const message =
        Object.keys(translated).length > 0 ? t.errors.server : result.rateLimited ? t.errors.rateLimit : t.errors.network;
      setStatus({ kind: "error", message });
      focusFirstError(form, translated);
    }
  }

  function focusFirstError(form: HTMLFormElement, errs: FieldErrors) {
    const first = Object.keys(errs)[0];
    if (!first) return;
    const el = form.querySelector<HTMLElement>(`[name="${first}"], [data-field="${first}"] input`);
    el?.focus();
  }

  const fieldProps = (name: keyof EnquiryPayload) => ({
    id: id(name),
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? id(`${name}-error`) : undefined,
  });

  const errorText = (name: keyof EnquiryPayload) =>
    errors[name] ? (
      <p id={id(`${name}-error`)} className={`mt-1.5 text-small ${onDark ? "text-[#f0a493]" : "form-error-text"}`}>
        {errors[name]}
      </p>
    ) : null;

  const options = (values: OptionValue[]) =>
    values.map((v) => (
      <option key={v} value={v}>
        {t.options[v]}
      </option>
    ));

  const copy = t.variants[source];
  const sending = status.kind === "sending";

  if (status.kind === "sent") {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className={`scroll-mt-[120px] rounded-[18px] border p-10 text-center outline-none ${onDark ? "border-sand-pale/25" : "border-border"}`}
      >
        <p className="font-serif text-h4">{t.thanks}</p>
        {status.reference && (
          <p className="mt-4 font-medium tracking-[0.06em] text-gold" dir="ltr">
            {status.reference}
          </p>
        )}
        <p className={`mt-3 text-small ${onDark ? "text-sand-pale/70" : "text-mid"}`}>{status.mailed ? t.thanksText : t.thanksTextPending}</p>
        <button
          type="button"
          className={`mt-8 ${onDark ? "btn btn-outline-light" : "btn btn-outline"}`}
          onClick={() => setStatus({ kind: "idle" })}
        >
          {t.another}
        </button>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate aria-busy={sending}>
      {/* Anti-spam honeypot: invisible to people, filled in by bots. Never name it "website", "url" or the
          like: browsers autofill such fields, and the real visitor's enquiry is then dropped as spam. */}
      <input
        type="text"
        name="hp_ref_x7"
        tabIndex={-1}
        autoComplete="off"
        data-1p-ignore
        data-lpignore="true"
        aria-hidden="true"
        // Hidden in place: an off-screen offset would widen right-to-left pages.
        className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0 [clip-path:inset(50%)]"
      />

      <div className="form-grid">
        <Field label={t.fullName} htmlFor={id("fullName")} required>
          <input className="form-control" type="text" placeholder={t.fullNamePlaceholder} autoComplete="name" {...fieldProps("fullName")} />
          {errorText("fullName")}
        </Field>

        <Field label={t.company} htmlFor={id("company")} required>
          <input className="form-control" type="text" placeholder={t.companyPlaceholder} autoComplete="organization" {...fieldProps("company")} />
          {errorText("company")}
        </Field>

        <Field label={t.email} htmlFor={id("email")} required>
          <input
            className="form-control"
            type="email"
            dir="ltr"
            placeholder={t.emailPlaceholder}
            autoComplete="email"
            {...fieldProps("email")}
          />
          {errorText("email")}
        </Field>

        {source === "contact" && (
          <Field label={t.phone} htmlFor={id("phone")}>
            <input
              className="form-control"
              type="tel"
              dir="ltr"
              placeholder={t.phonePlaceholder}
              autoComplete="tel"
              {...fieldProps("phone")}
            />
            {errorText("phone")}
          </Field>
        )}

        <Field
          label={source === "bulk" ? t.destinationCountry : t.country}
          htmlFor={id("country")}
          required
          full={source === "contact"}
        >
          <input className="form-control" type="text" placeholder={t.countryPlaceholder} autoComplete="country-name" {...fieldProps("country")} />
          {errorText("country")}
        </Field>

        {source === "home" && (
          <fieldset className="form-group form-full" data-field="interests">
            {/* A legend sits outside the fieldset's flex gap, so it gets the 6px explicitly. */}
            <legend className="form-label mb-1.5">{t.sourcingNeed}</legend>
            <div className="form-checkbox-group">
              <label className="form-checkbox">
                <input type="radio" name="interest" value="bulk" />
                <span>{t.interests.bulk}</span>
              </label>
              <label className="form-checkbox">
                <input type="radio" name="interest" value="packaged" />
                <span>{t.interests.packaged}</span>
              </label>
              <label className="form-checkbox">
                <input type="radio" name="interest" value="privateLabel" />
                <span>{t.interests.privateLabel}</span>
              </label>
            </div>
          </fieldset>
        )}

        {source === "contact" && (
          <fieldset
            className="form-group form-full"
            data-field="interests"
            aria-describedby={errors.interests ? id("interests-error") : undefined}
          >
            <legend className="form-label mb-1.5">
              {t.enquiryType} <span className="text-gold">*</span>
            </legend>
            <div className="form-checkbox-group">
              {(
                [
                  ["bulk", t.interests.bulk],
                  ["packaged", t.interests.packagedOrzeta],
                  ["privateLabel", t.interests.privateLabel],
                  ["distributor", t.interests.distributor],
                ] as const
              ).map(([value, label]) => (
                <label key={value} className="form-checkbox">
                  <input
                    type="checkbox"
                    value={value}
                    checked={interests.includes(value)}
                    onChange={(e) =>
                      setInterests((cur) => (e.target.checked ? [...cur, value] : cur.filter((v) => v !== value)))
                    }
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
            {errorText("interests")}
          </fieldset>
        )}

        {source === "bulk" && (
          <>
            <Field label={t.oilCategory} htmlFor={id("oilCategory")} required>
              <select className="form-control" {...fieldProps("oilCategory")} {...controlled(prefill, "oilCategory")}>
                <option value="">{t.selectCategory}</option>
                {options(OIL_CATEGORIES)}
              </select>
              {errorText("oilCategory")}
            </Field>

            <Field label={t.organicPreference} htmlFor={id("organicPreference")} required>
              <select className="form-control" {...fieldProps("organicPreference")} {...controlled(prefill, "organicPreference")}>
                <option value="">{t.selectOption}</option>
                {options(ORGANIC_PREFERENCES)}
              </select>
              {errorText("organicPreference")}
            </Field>

            <Field label={t.volume} htmlFor={id("volume")} required>
              <input className="form-control" type="text" placeholder={t.volumePlaceholder} {...fieldProps("volume")} />
              {errorText("volume")}
            </Field>

            <Field label={t.preferredFormat} htmlFor={id("format")} required>
              <select className="form-control" {...fieldProps("format")} {...controlled(prefill, "format")}>
                <option value="">{t.selectFormat}</option>
                {options(FORMATS)}
              </select>
              {errorText("format")}
            </Field>

            <Field label={t.targetSpec} htmlFor={id("targetSpec")} required full>
              <input className="form-control" type="text" placeholder={t.targetSpecPlaceholder} {...fieldProps("targetSpec")} />
              {errorText("targetSpec")}
            </Field>
          </>
        )}

        {source !== "bulk" && (
          <Field label={source === "contact" ? t.volumePerYear : t.volume} htmlFor={id("volume")} full>
            <select className="form-control" defaultValue="" {...fieldProps("volume")}>
              <option value="">{t.selectRange}</option>
              {options(VOLUME_RANGES)}
            </select>
          </Field>
        )}

        <Field label={t.message} htmlFor={id("message")} required={source === "bulk"} full>
          <textarea
            className="form-control"
            placeholder={source === "bulk" ? t.messagePlaceholderBulk : t.messagePlaceholder}
            {...fieldProps("message")}
          />
          {errorText("message")}
        </Field>

        <div className="form-full">
          {status.kind === "error" && (
            <p role="alert" className={`mb-4 text-center text-small ${onDark ? "text-[#f0a493]" : "form-error-text"}`}>
              {status.message}
            </p>
          )}
          <button type="submit" className={`${BUTTON[source]} w-full justify-center disabled:opacity-60`} disabled={sending}>
            {sending ? t.sending : copy.submit}
            {!sending && <ArrowRight />}
          </button>
          <p className={`mt-3.5 text-center text-micro tracking-[0.04em] ${onDark ? "text-sand-pale/60" : "text-muted"}`}>
            {copy.note}
          </p>
        </div>
      </div>
    </form>
  );
}

function controlled(prefill: ReturnType<typeof useBulkPrefill>, key: "oilCategory" | "organicPreference" | "format") {
  if (!prefill) return { defaultValue: "" };
  return {
    value: prefill.values[key],
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => prefill.set({ [key]: e.target.value }),
  };
}

function Field({
  label,
  htmlFor,
  required,
  full,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  full?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={full ? "form-group form-full" : "form-group"}>
      <label className="form-label" htmlFor={htmlFor}>
        {label} {required && <span className="text-gold">*</span>}
      </label>
      {children}
    </div>
  );
}
