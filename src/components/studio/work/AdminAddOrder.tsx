"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { postJson } from "@/lib/studio/post";

const FIELDS = [
  ["fullName", "Contact name", "text", 120, true], ["company", "Company", "text", 160, true], ["email", "Client's login email", "email", 254, true],
  ["country", "Country", "text", 120, true], ["volume", "Quantity", "text", 80, false],
] as const;

/** An order agreed by email or phone, added by the team so that its client can follow it too. */
export function AdminAddOrder() {
  const router = useRouter();
  const [fields, setFields] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setMessage(null);
    setFields({});
    const result = await postJson<{ reference: string }>("/admin/requests", Object.fromEntries(new FormData(form)));
    setBusy(false);
    if (!result.ok) {
      setFields(result.fields);
      return setMessage({ ok: false, text: result.error });
    }
    form.reset();
    setMessage({ ok: true, text: `Added: ${result.data.reference}. Set its first step in the list.` });
    router.refresh();
  }

  return (
    <details className="wk-more card">
      <summary>Add an order agreed by email or phone</summary>
      <form onSubmit={add} className="grid gap-4">
        <div className="wk-track-fields">
          <label className="studio-auth-field"><span>What they buy</span>
            <span className="studio-auth-input">
              <select name="interest" defaultValue="bulk">
                <option value="bulk">Bulk olive oil</option><option value="packaged">ORZETA bottles and tins</option><option value="privateLabel">Private label</option><option value="sample">Samples</option>
              </select>
            </span>
          </label>
          {FIELDS.map(([name, label, type, max, required]) => (
            <label key={name} className="studio-auth-field"><span>{label}</span>
              <span className="studio-auth-input" data-invalid={Boolean(fields[name])}><input name={name} type={type} maxLength={max} required={required} autoComplete="off" /></span>
              {fields[name] && <span className="studio-auth-error">{fields[name]}</span>}
            </label>
          ))}
        </div>
        <label className="studio-auth-field"><span>Details <em className="studio-optional">(the client reads them)</em></span><span className="studio-auth-input"><textarea name="message" rows={2} maxLength={2000} /></span></label>
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className="btn min-h-9 px-4 text-sm" disabled={busy}>{busy ? "Adding…" : "Add the order"}</button>
          {message && <span role={message.ok ? "status" : "alert"} className={`text-sm ${message.ok ? "text-success" : "text-danger"}`}>{message.text}</span>}
        </div>
      </form>
    </details>
  );
}
