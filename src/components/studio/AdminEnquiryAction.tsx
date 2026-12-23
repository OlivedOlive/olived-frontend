"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { ENQUIRY_STATUSES, type EnquiryStatus } from "@/lib/studio/enquiry-status";
import { postJson } from "@/lib/studio/post";

/** Where a website request stands, and the team's own note about it. The admin dashboard is in English. */
export function AdminEnquiryAction({ id, status, note }: { id: string; status: EnquiryStatus; note: string }) {
  const router = useRouter();
  const noteId = useId();
  const [text, setText] = useState(note);
  const [saved, setSaved] = useState(note);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function save(change: { status?: EnquiryStatus; note?: string }) {
    setBusy(true);
    setMessage(null);
    const result = await postJson(`/admin/enquiries/${encodeURIComponent(id)}`, change);
    setBusy(false);
    if (!result.ok) return setMessage({ ok: false, text: result.error });
    if (change.note !== undefined) setSaved(change.note);
    setMessage({ ok: true, text: "Saved" });
    router.refresh();
  }

  return (
    <div className="admin-enquiry-action">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Status">
        {ENQUIRY_STATUSES.map(([value, label]) => (
          <button key={value} type="button" className="admin-chip" aria-pressed={status === value} aria-current={status === value ? "true" : undefined} disabled={busy || status === value} onClick={() => save({ status: value })}>
            {label}
          </button>
        ))}
      </div>
      <label htmlFor={noteId} className="text-xs text-mid">Our note (the buyer never sees it)</label>
      <textarea id={noteId} className="input" rows={3} maxLength={4000} value={text} onChange={(e) => setText(e.target.value)} placeholder="Offer sent, price agreed, call back in March…" />
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn min-h-9 px-3 text-sm" disabled={busy || text.trim() === saved.trim()} onClick={() => save({ note: text.trim() })}>
          {busy ? "Saving…" : "Save note"}
        </button>
        {message && <span role={message.ok ? "status" : "alert"} className={`text-xs ${message.ok ? "text-success" : "text-danger"}`}>{message.text}</span>}
      </div>
    </div>
  );
}
