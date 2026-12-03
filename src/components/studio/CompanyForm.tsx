"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { postJson } from "@/lib/studio/post";
import { BUSINESS_TYPE_LABEL, type BusinessType, type Company } from "@/lib/studio/types";

type Values = Record<Exclude<keyof Company, "id">, string>;
const toValues = (c: Company): Values => ({
  name: c.name,
  legalName: c.legalName ?? "",
  businessType: c.businessType ?? "",
  taxId: c.taxId ?? "",
  address: c.address ?? "",
  city: c.city ?? "",
  postalCode: c.postalCode ?? "",
  country: c.country ?? "",
  phone: c.phone ?? "",
  website: c.website ?? "",
});

/**
 * The company's business details, used by OLIVED for quotes, invoices and the importer line on labels.
 * The company's admin edits them; other members see them read only.
 */
export function CompanyForm({ company, canEdit, countries }: { company: Company; canEdit: boolean; countries: { code: string; name: string }[] }) {
  const router = useRouter();
  const { m } = useStudioI18n();
  const t = m.company;
  const [values, setValues] = useState<Values>(() => toValues(company));
  const [busy, setBusy] = useState(false);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ tone: "good" | "bad"; text: string } | null>(null);

  const set = (key: keyof Values) => (event: { target: { value: string } }) => setValues((v) => ({ ...v, [key]: event.target.value }));

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setFields({});
    setMessage(null);
    const result = await postJson<{ organization: Company }>("/auth/company", values);
    setBusy(false);
    if (!result.ok) {
      setFields(result.fields);
      setMessage({ tone: "bad", text: result.error });
      return;
    }
    setValues(toValues(result.data.organization));
    setMessage({ tone: "good", text: t.saved });
    router.refresh();
  }

  const text = (key: keyof Values, label: string, props: { autoComplete?: string; placeholder?: string; maxLength: number; required?: boolean; type?: string }) => (
    <label className="studio-auth-field">
      <span>{label}{props.required ? "" : <em className="studio-optional"> {m.common.optional}</em>}</span>
      <span className="studio-auth-input" data-invalid={Boolean(fields[key])}>
        <input value={values[key]} onChange={set(key)} disabled={!canEdit} type={props.type ?? "text"} {...props} />
      </span>
      {fields[key] && <span className="studio-auth-error">{fields[key]}</span>}
    </label>
  );

  return (
    <form onSubmit={save} className="grid gap-4">
      {!canEdit && <p className="text-sm text-mid">{t.adminOnly}</p>}
      <div className="studio-form-grid">
        {text("name", t.name, { autoComplete: "organization", maxLength: 160, required: true })}
        {text("legalName", t.legalName, { placeholder: t.legalNamePlaceholder, maxLength: 200 })}
        <label className="studio-auth-field">
          <span>{t.businessType}<em className="studio-optional"> {m.common.optional}</em></span>
          <span className="studio-auth-input" data-invalid={Boolean(fields.businessType)}>
            <select value={values.businessType} onChange={set("businessType")} disabled={!canEdit}>
              <option value="">{m.common.choose}</option>
              {(Object.keys(BUSINESS_TYPE_LABEL) as BusinessType[]).map((key) => (
                <option key={key} value={key}>{t.types[key]}</option>
              ))}
            </select>
          </span>
          {fields.businessType && <span className="studio-auth-error">{fields.businessType}</span>}
        </label>
        {text("taxId", t.taxId, { placeholder: t.taxIdPlaceholder, maxLength: 60 })}
        <div className="studio-form-wide">
          {text("address", t.address, { autoComplete: "street-address", maxLength: 500 })}
        </div>
        {text("city", t.city, { autoComplete: "address-level2", maxLength: 120 })}
        {text("postalCode", t.postalCode, { autoComplete: "postal-code", maxLength: 20 })}
        <label className="studio-auth-field">
          <span>{t.country}<em className="studio-optional"> {m.common.optional}</em></span>
          <span className="studio-auth-input" data-invalid={Boolean(fields.country)}>
            <select value={values.country} onChange={set("country")} disabled={!canEdit} autoComplete="country">
              <option value="">{m.common.choose}</option>
              {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
            </select>
          </span>
          {fields.country && <span className="studio-auth-error">{fields.country}</span>}
        </label>
        {text("phone", t.phone, { autoComplete: "tel", type: "tel", placeholder: "+33 1 23 45 67 89", maxLength: 40 })}
        <div className="studio-form-wide">
          {text("website", t.website, { autoComplete: "url", placeholder: t.websitePlaceholder, maxLength: 200 })}
        </div>
      </div>
      {message && <p role="status" className={message.tone === "good" ? "studio-auth-ok" : "studio-auth-alert"}>{message.text}</p>}
      {canEdit && (
        <button type="submit" className="studio-cta justify-self-start" disabled={busy}>
          {busy ? <><span className="studio-spinner" aria-hidden="true" />{m.common.saving}</> : t.save}
        </button>
      )}
    </form>
  );
}
