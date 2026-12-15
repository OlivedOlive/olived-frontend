"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { ArrowRight } from "@/components/icons";
import type { SiteCopy } from "@/content/copy";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { submitEnquiry, validateEnquiry, type EnquiryPayload, type EnquirySource, type FieldErrors, type Interest } from "@/lib/enquiry";
import { useQuotePrefill } from "./QuotePrefill";

type FormText = Dictionary["form"];
type QuoteText = SiteCopy["quote"];
type OptionValue = keyof FormText["options"];

// Values go to the sales team in English, whatever language the buyer uses; only labels are translated.
const VOLUME_RANGES: OptionValue[] = ["Under 5 MT", "5 – 20 MT", "20 – 100 MT", "100 – 500 MT", "500 MT +"];
const ORGANIC_PREFERENCES: OptionValue[] = ["Conventional", "Organic", "No preference"];
const FORMATS: OptionValue[] = ["Carton Totes", "Food-Grade Drums", "IBC 1000L", "Flexitank", "Road Tanker", "Bulk Shipment", "Not sure yet"];
const INCOTERMS = ["EXW", "FCA", "FOB", "CFR", "CIF", "DAP"] as const;
const MATERIALS = [
  ["Glass", "glass"],
  ["PET", "pet"],
  ["Tin", "tin"],
] as const;
const TYPES: Interest[] = ["bulk", "privateLabel", "packaged", "distributor", "sample", "general"];

type Choice = { value: string; label: string };
type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; reference?: string; confirmed: boolean; email: string; mailed: boolean } | { kind: "error"; message: string };

const noSubscribe = () => () => {};

const msSince = (start: number) => Date.now() - start;

/**
 * The site's enquiry form. The buyer first says what they need (bulk, private label, the ORZETA
 * range, distribution, a sample or a question), and the form asks only what matters for it. What the
 * buyer already chose on another page arrives in the address (?interest, grade, format, topic) or
 * from the same page (QuotePrefill). Details without a column of their own travel as labelled lines
 * at the top of the message, in English, for the sales team. The buyer sees a confirmation and their
 * reference only once the backend has accepted the enquiry.
 */
export function QuoteForm({
  source,
  defaultType,
  t,
  q,
  b,
  products,
  samples,
}: {
  source: EnquirySource;
  defaultType?: Interest;
  t: FormText;
  q: QuoteText;
  b: SiteCopy["business"]["form"];
  products: Choice[];
  samples: Choice[];
}) {
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  // The address and the page's own links choose for the buyer until they choose themselves.
  const linked = new URLSearchParams(useSyncExternalStore(noSubscribe, () => window.location.search, () => ""));
  const known = useQuotePrefill();
  const prefill = { organicPreference: known?.organicPreference ?? linked.get("grade") ?? "", format: known?.format ?? linked.get("format") ?? "" };
  const linkedType = TYPES.find((v) => v === linked.get("interest"));
  const topic = linked.get("topic")?.slice(0, 200);
  const [picked, setType] = useState<Interest | null>(null);
  const type = picked ?? linkedType ?? defaultType ?? null;
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const openedAt = useRef(0);
  const successRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    openedAt.current = msSince(0);
  }, []);
  useEffect(() => {
    if (status.kind !== "sent" || !successRef.current) return;
    successRef.current.scrollIntoView({ block: "center", behavior: "smooth" });
    successRef.current.focus({ preventScroll: true });
  }, [status.kind]);

  const typeLabel: Record<Interest, string> = {
    bulk: t.interests.bulk,
    privateLabel: t.interests.privateLabel,
    packaged: t.interests.packagedOrzeta,
    distributor: t.interests.distributor,
    sample: b.sample,
    general: b.general,
  };
  const typeText: Record<Interest, string> = {
    bulk: q.bulkText,
    privateLabel: q.privateLabelText,
    packaged: q.packagedText,
    distributor: q.distributorText,
    sample: b.sampleText,
    general: b.generalText,
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const str = (k: string) => String(data.get(k) ?? "").trim();
    const all = (k: string) => data.getAll(k).map(String).join(", ");

    if (!type) {
      setErrors({ interests: t.errors.interests });
      form.querySelector<HTMLInputElement>('[name="buyerType"]')?.focus();
      return;
    }

    // Lines for the sales team, in English; empty answers are left out.
    const lines: [string, string][] = [];
    const payload: EnquiryPayload = {
      source,
      interests: [type],
      fullName: str("fullName"),
      company: str("company"),
      email: str("email"),
      phone: str("phone"),
      country: str("country"),
      website: str("hp_ref_x7"),
      fillMs: openedAt.current ? msSince(openedAt.current) : undefined,
    };
    if (type === "bulk") {
      payload.oilCategory = "Extra Virgin Olive Oil";
      payload.organicPreference = str("organicPreference");
      payload.volume = str("volume");
      payload.format = str("format");
      payload.targetSpec = str("targetSpec");
      lines.push(["Destination port", str("port")], ["Delivery terms", str("incoterm")], ["Required by", str("requiredBy")]);
    } else if (type === "privateLabel") {
      payload.organicPreference = str("organicPreference");
      payload.format = str("material");
      const capacity = str("capacity");
      payload.targetSpec = capacity ? `Capacity: ${capacity}` : "";
      const units = str("units");
      payload.volume = units ? `${units} bottles` : "";
      lines.push(["Label requirements", str("labelNeeds")], ["Project deadline", str("deadline")]);
    } else if (type === "packaged") {
      payload.volume = str("orderSize");
      lines.push(["Products", all("products")]);
    } else if (type === "sample") {
      lines.push(["Samples", all("products")]);
    } else if (type === "distributor") {
      payload.volume = str("annualVolume");
      lines.push(["Distribution channels", str("channels")], ["Products", all("products")], ["Territory", str("territory")], ["Experience", str("experience")]);
    }
    const head = lines.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
    const message = str("message");
    payload.message = [head.join("\n"), message].filter(Boolean).join("\n\n");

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
      setStatus({ kind: "sent", reference: result.reference, confirmed: Boolean(result.confirmed), email: payload.email, mailed: result.mailed });
      setType(null);
      form.reset();
    } else {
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
  }

  const err = (name: keyof FieldErrors) =>
    errors[name] ? (
      <p id={id(`${name}-error`)} className="mt-1.5 text-small text-[#f0a493]">
        {errors[name]}
      </p>
    ) : null;
  const props = (name: keyof EnquiryPayload) => ({
    id: id(name),
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? id(`${name}-error`) : undefined,
  });
  const options = (values: readonly string[], label?: (v: string) => string) =>
    values.map((v) => (
      <option key={v} value={v}>
        {label ? label(v) : v}
      </option>
    ));
  const opt = (v: string) => t.options[v as OptionValue] ?? v;

  if (status.kind === "sent") {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="quote-done scroll-mt-[120px] outline-none">
        <p className="font-serif text-h4">{t.thanks}</p>
        {status.reference && (
          <p className="quote-ref">
            <span>{q.reference}</span>
            <strong dir="ltr">{status.reference}</strong>
          </p>
        )}
        <p className="quote-done-text">
          {status.confirmed ? q.confirmation.replace("{email}", status.email) : status.mailed ? t.thanksText : t.thanksTextPending}
        </p>
        <p className="quote-next-title">{q.nextTitle}</p>
        <ol className="quote-next">
          {[q.next1, q.next2, q.next3].map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <button type="button" className="btn btn-outline-light mt-8" onClick={() => setStatus({ kind: "idle" })}>
          {t.another}
        </button>
      </div>
    );
  }

  const sending = status.kind === "sending";
  const productChecks = (choices: Choice[], legend: string) => (
    <fieldset className="form-group form-full">
      <legend className="form-label mb-1.5">{legend}</legend>
      <div className="form-checkbox-group">
        {choices.map((p) => (
          <label key={p.value} className="form-checkbox">
            <input type="checkbox" name="products" value={p.value} />
            <span>{p.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );

  return (
    <form onSubmit={onSubmit} noValidate aria-busy={sending} className="quote-form">
      <input
        type="text"
        name="hp_ref_x7"
        tabIndex={-1}
        autoComplete="off"
        data-1p-ignore
        data-lpignore="true"
        aria-hidden="true"
        className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0 [clip-path:inset(50%)]"
      />

      <fieldset className="quote-step" aria-describedby={errors.interests ? id("interests-error") : undefined}>
        <legend className="quote-step-title">
          <span>1</span> {q.stepNeed}
        </legend>
        <div className="quote-types">
          {TYPES.map((v) => (
            <label key={v} className={type === v ? "quote-type is-on" : "quote-type"}>
              <input type="radio" name="buyerType" value={v} checked={type === v} onChange={() => setType(v)} />
              <strong>{typeLabel[v]}</strong>
              <span>{typeText[v]}</span>
            </label>
          ))}
        </div>
        {err("interests")}
      </fieldset>

      {type && type !== "general" && (
        <fieldset className="quote-step" key={type}>
          <legend className="quote-step-title">
            <span>2</span> {q.stepProject}
          </legend>
          <div className="form-grid">
            {type === "bulk" && (
              <>
                <Field label={t.organicPreference} htmlFor={id("organicPreference")}>
                  <select key={prefill.organicPreference} className="form-control" defaultValue={prefill.organicPreference} {...props("organicPreference")}>
                    <option value="">{t.selectOption}</option>
                    {options(ORGANIC_PREFERENCES, opt)}
                  </select>
                </Field>
                <Field label={t.volume} htmlFor={id("volume")}>
                  <select className="form-control" defaultValue="" {...props("volume")}>
                    <option value="">{t.selectRange}</option>
                    {options(VOLUME_RANGES, opt)}
                  </select>
                </Field>
                <Field label={t.preferredFormat} htmlFor={id("format")}>
                  <select key={prefill.format} className="form-control" defaultValue={prefill.format} {...props("format")}>
                    <option value="">{t.selectFormat}</option>
                    {options(FORMATS, opt)}
                  </select>
                </Field>
                <Field label={q.deliveryTerms} htmlFor={id("incoterm")}>
                  <select className="form-control" defaultValue="" id={id("incoterm")} name="incoterm">
                    <option value="">{t.selectOption}</option>
                    {options(INCOTERMS)}
                    <option value="Not sure yet">{opt("Not sure yet")}</option>
                  </select>
                </Field>
                <Field label={q.destinationPort} htmlFor={id("port")}>
                  <input className="form-control" type="text" maxLength={80} placeholder={q.portPlaceholder} id={id("port")} name="port" />
                </Field>
                <Field label={q.requiredBy} htmlFor={id("requiredBy")}>
                  <input className="form-control" type="month" id={id("requiredBy")} name="requiredBy" />
                </Field>
                <Field label={t.targetSpec} htmlFor={id("targetSpec")} full>
                  <input className="form-control" type="text" maxLength={300} placeholder={t.targetSpecPlaceholder} {...props("targetSpec")} />
                  {err("targetSpec")}
                </Field>
              </>
            )}

            {type === "privateLabel" && (
              <>
                <Field label={t.organicPreference} htmlFor={id("organicPreference")}>
                  <select key={prefill.organicPreference} className="form-control" defaultValue={prefill.organicPreference} {...props("organicPreference")}>
                    <option value="">{t.selectOption}</option>
                    {options(ORGANIC_PREFERENCES, opt)}
                  </select>
                </Field>
                <Field label={q.bottleMaterial} htmlFor={id("material")}>
                  <select className="form-control" defaultValue="" id={id("material")} name="material">
                    <option value="">{t.selectOption}</option>
                    {MATERIALS.map(([value, key]) => (
                      <option key={value} value={value}>
                        {q[key]}
                      </option>
                    ))}
                    <option value="Not sure yet">{opt("Not sure yet")}</option>
                  </select>
                </Field>
                <Field label={q.capacity} htmlFor={id("capacity")}>
                  <input className="form-control" type="text" maxLength={40} placeholder={q.capacityPlaceholder} id={id("capacity")} name="capacity" />
                </Field>
                <Field label={q.units} htmlFor={id("units")}>
                  <input className="form-control" type="text" inputMode="numeric" maxLength={30} placeholder={q.unitsPlaceholder} id={id("units")} name="units" />
                </Field>
                <Field label={q.labelNeeds} htmlFor={id("labelNeeds")}>
                  <input className="form-control" type="text" maxLength={300} placeholder={q.labelPlaceholder} id={id("labelNeeds")} name="labelNeeds" />
                </Field>
                <Field label={q.deadline} htmlFor={id("deadline")}>
                  <input className="form-control" type="month" id={id("deadline")} name="deadline" />
                </Field>
              </>
            )}

            {type === "packaged" && (
              <>
                {productChecks(products, q.products)}
                <Field label={q.orderSize} htmlFor={id("orderSize")} full>
                  <input className="form-control" type="text" maxLength={80} placeholder={q.orderSizePlaceholder} id={id("orderSize")} name="orderSize" />
                </Field>
              </>
            )}

            {type === "sample" && productChecks(samples, b.sampleProducts)}

            {type === "distributor" && (
              <>
                <Field label={q.channels} htmlFor={id("channels")}>
                  <input className="form-control" type="text" maxLength={200} placeholder={q.channelsPlaceholder} id={id("channels")} name="channels" />
                </Field>
                <Field label={q.annualVolume} htmlFor={id("annualVolume")}>
                  <input className="form-control" type="text" maxLength={80} placeholder={q.annualPlaceholder} id={id("annualVolume")} name="annualVolume" />
                </Field>
                <Field label={q.territory} htmlFor={id("territory")}>
                  <input className="form-control" type="text" maxLength={200} placeholder={q.territoryPlaceholder} id={id("territory")} name="territory" />
                </Field>
                <Field label={q.experience} htmlFor={id("experience")}>
                  <input className="form-control" type="text" maxLength={300} placeholder={q.experiencePlaceholder} id={id("experience")} name="experience" />
                </Field>
                {productChecks(products, q.products)}
              </>
            )}
          </div>
        </fieldset>
      )}

      <fieldset className="quote-step">
        <legend className="quote-step-title">
          <span>{type && type !== "general" ? 3 : 2}</span> {q.stepDetails}
        </legend>
        <div className="form-grid">
          <Field label={t.fullName} htmlFor={id("fullName")} required>
            <input className="form-control" type="text" placeholder={t.fullNamePlaceholder} autoComplete="name" {...props("fullName")} />
            {err("fullName")}
          </Field>
          <Field label={t.company} htmlFor={id("company")} required>
            <input className="form-control" type="text" placeholder={t.companyPlaceholder} autoComplete="organization" {...props("company")} />
            {err("company")}
          </Field>
          <Field label={t.email} htmlFor={id("email")} required>
            <input className="form-control" type="email" dir="ltr" placeholder={t.emailPlaceholder} autoComplete="email" {...props("email")} />
            {err("email")}
          </Field>
          <Field label={type === "privateLabel" || type === "distributor" ? t.destinationCountry : t.country} htmlFor={id("country")} required>
            <input className="form-control" type="text" placeholder={t.countryPlaceholder} autoComplete="country-name" {...props("country")} />
            {err("country")}
          </Field>
          <Field label={t.phone} htmlFor={id("phone")} full>
            <input className="form-control" type="tel" dir="ltr" maxLength={40} placeholder={t.phonePlaceholder} autoComplete="tel" {...props("phone")} />
          </Field>
          <Field label={t.message} htmlFor={id("message")} full>
            <textarea key={topic} className="form-control" defaultValue={topic ? `${topic}\n\n` : undefined} placeholder={t.messagePlaceholder} {...props("message")} />
            {err("message")}
          </Field>
          <div className="form-full">
            {status.kind === "error" && (
              <p role="alert" className="mb-4 text-center text-small text-[#f0a493]">
                {status.message}
              </p>
            )}
            <button type="submit" className="btn btn-gold w-full justify-center disabled:opacity-60" disabled={sending}>
              {sending ? t.sending : t.variants.contact.submit}
              {!sending && <ArrowRight />}
            </button>
            <p className="mt-3.5 text-center text-micro tracking-[0.04em] text-sand-pale/60">{t.variants.contact.note}</p>
          </div>
        </div>
      </fieldset>
    </form>
  );
}

function Field({ label, htmlFor, required, full, children }: { label: string; htmlFor: string; required?: boolean; full?: boolean; children: ReactNode }) {
  return (
    <div className={full ? "form-group form-full" : "form-group"}>
      <label className="form-label" htmlFor={htmlFor}>
        {label} {required && <span className="text-gold">*</span>}
      </label>
      {children}
    </div>
  );
}
