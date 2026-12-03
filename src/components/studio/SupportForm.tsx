"use client";

import { usePathname } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { postJson } from "@/lib/studio/post";

/** The same topics as the backend (routes/support.ts); their names come from the catalog. */
const TOPICS = ["how", "design", "rules", "barcode", "problem", "order", "other"] as const;

/** A question or a problem, sent to the OLIVED team (contact@olived.tn); the answer comes by email. */
export function SupportForm({ designs }: { designs: { id: string; name: string }[] }) {
  const page = usePathname();
  const { m } = useStudioI18n();
  const t = m.support;
  const [topic, setTopic] = useState("");
  const [designId, setDesignId] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<{ tone: "good" | "bad"; text: string } | null>(null);

  async function send(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setFields({});
    setStatus(null);
    const result = await postJson<{ emailed: boolean }>("/support", { topic, designId, subject, message, page });
    setBusy(false);
    if (!result.ok) {
      setFields(result.fields);
      setStatus({ tone: "bad", text: result.error });
      return;
    }
    setSubject("");
    setMessage("");
    setDesignId("");
    setStatus({
      tone: "good",
      text: result.data.emailed ? t.sentEmail : t.sentStudio,
    });
  }

  const error = (key: string) => fields[key] && <span className="studio-auth-error">{fields[key]}</span>;

  return (
    <form onSubmit={send} className="grid gap-4">
      <div className="studio-form-grid">
        <label className="studio-auth-field">
          <span>{t.topic}</span>
          <span className="studio-auth-input" data-invalid={Boolean(fields.topic)}>
            <select value={topic} onChange={(e) => setTopic(e.target.value)} required>
              <option value="">{m.common.choose}</option>
              {TOPICS.map((key) => <option key={key} value={key}>{t.topics[key]}</option>)}
            </select>
          </span>
          {error("topic")}
        </label>
        <label className="studio-auth-field">
          <span>{t.design}<em className="studio-optional"> {m.common.optional}</em></span>
          <span className="studio-auth-input" data-invalid={Boolean(fields.designId)}>
            <select value={designId} onChange={(e) => setDesignId(e.target.value)}>
              <option value="">{t.noDesign}</option>
              {designs.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </span>
          {error("designId")}
        </label>
        <div className="studio-form-wide">
          <label className="studio-auth-field">
            <span>{t.subject}</span>
            <span className="studio-auth-input" data-invalid={Boolean(fields.subject)}>
              <input value={subject} onChange={(e) => setSubject(e.target.value)} required minLength={3} maxLength={160} placeholder={t.subjectPlaceholder} />
            </span>
            {error("subject")}
          </label>
        </div>
        <div className="studio-form-wide">
          <label className="studio-auth-field">
            <span>{t.message}</span>
            <span className="studio-auth-input" data-invalid={Boolean(fields.message)}>
              <textarea className="studio-textarea" value={message} onChange={(e) => setMessage(e.target.value)} required minLength={10} maxLength={5000} rows={6}
                placeholder={t.messagePlaceholder} />
            </span>
            {fields.message ? error("message") : <span className="studio-auth-hint">{message.length} / 5000</span>}
          </label>
        </div>
      </div>
      {status && <p role="status" className={status.tone === "good" ? "studio-auth-ok" : "studio-auth-alert"}>{status.text}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="studio-cta" disabled={busy}>
          {busy ? <><span className="studio-spinner" aria-hidden="true" />{m.common.sending}</> : t.send}
        </button>
        <span className="text-xs text-mid">{t.orWrite} <a className="underline" href="mailto:contact@olived.tn" dir="ltr">contact@olived.tn</a></span>
      </div>
    </form>
  );
}
