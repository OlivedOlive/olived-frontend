"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { postJson } from "@/lib/studio/post";

/** The files olived-backend accepts (enquiries/artwork.ts REPLY_TYPES): some computers name no type for Office files. */
const TYPES: Record<string, string> = {
  pdf: "application/pdf", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};
const MAX_FILE = 10 * 1024 * 1024;
const MAX_TOTAL = 15 * 1024 * 1024;
const MAX_FILES = 10;

export type SentReply = { id: string; author: string; subject: string; text: string; files: { name: string; size: number }[]; sentAt: string };
type Attached = { key: string; name: string; size: number; token?: string; error?: string };

const extension = (name: string) => name.split(".").pop()!.toLowerCase();
export const fileSize = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);
const newId = () => {
  // crypto.randomUUID is absent on a page opened over plain http.
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6]! & 15) | 64;
  b[8] = (b[8]! & 63) | 128;
  return [...b].map((x) => x.toString(16).padStart(2, "0")).join("").replace(/^(.{8})(.{4})(.{4})(.{4})/, "$1-$2-$3-$4-");
};

async function upload(file: File): Promise<{ token: string } | { error: string }> {
  try {
    const res = await fetch("/api/studio/admin/enquiries/files", {
      method: "POST",
      headers: { "Content-Type": TYPES[extension(file.name)]!, "X-File-Name": encodeURIComponent(file.name) },
      body: file,
    });
    const data = await res.json().catch(() => ({}));
    return res.ok ? { token: data.token } : { error: data.error ?? "Not uploaded" };
  } catch {
    return { error: "Not uploaded. Check your connection." };
  }
}

/** The answer to a website request: written here, sent by email with its files. The admin dashboard is in English. */
export function AdminReply({ id, reference, name, email, about }: { id: string; reference: string; name: string; email: string; about: string }) {
  const router = useRouter();
  const uid = useId();
  const greeting = `Hello ${name},\n\n`;
  const [subject, setSubject] = useState(`Re: ${about || "Your request to OLIVED"}`.slice(0, 180));
  const [text, setText] = useState(greeting);
  const [files, setFiles] = useState<Attached[]>([]);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  // Kept while an answer is tried again, so the buyer never receives it twice.
  const replyId = useRef("");

  const good = files.filter((f) => !f.error);
  const uploading = good.some((f) => !f.token);
  const total = good.reduce((n, f) => n + f.size, 0);
  const written = text.trim() !== "" && text.trim() !== greeting.trim();

  function attach(list: FileList | null) {
    if (!list || busy) return;
    setMessage(null);
    const chosen = [...list].slice(0, MAX_FILES - files.length);
    if (chosen.length < list.length) setMessage({ ok: false, text: `${MAX_FILES} files at most.` });
    for (const file of chosen) {
      const key = newId();
      const error = !TYPES[extension(file.name)] ? "This format is not accepted" : file.size > MAX_FILE ? "Too large: 10 MB at most" : file.size === 0 ? "This file is empty" : undefined;
      setFiles((all) => [...all, { key, name: file.name, size: file.size, error }]);
      if (!error) void upload(file).then((r) => setFiles((all) => all.map((f) => (f.key === key ? { ...f, ...r } : f))));
    }
  }

  async function send() {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    replyId.current ||= newId();
    const result = await postJson(`/admin/enquiries/${encodeURIComponent(id)}/reply`, { id: replyId.current, subject, text, files: good.map((f) => f.token) });
    setBusy(false);
    if (!result.ok) return setMessage({ ok: false, text: result.error });
    replyId.current = "";
    setText(greeting);
    setFiles([]);
    setMessage({ ok: true, text: `Sent to ${email}` });
    // An answered request leaves the list of new ones: it is shown by its reference, with the answer.
    router.push(`?tab=enquiries&q=${reference}`, { scroll: false });
    router.refresh();
  }

  return (
    <section
      className="admin-answer" id={`reply-${id}`} aria-labelledby={`${uid}-t`} data-over={over || undefined}
      onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setOver(true); } }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false); }}
      onDrop={(e) => { e.preventDefault(); setOver(false); attach(e.dataTransfer.files); }}
    >
      <h4 id={`${uid}-t`}>Answer by email <span>to {email}</span></h4>
      <label htmlFor={`${uid}-s`}>Subject</label>
      <input id={`${uid}-s`} className="input" maxLength={180} value={subject} disabled={busy} onChange={(e) => setSubject(e.target.value)} />
      <label htmlFor={`${uid}-m`}>Your answer</label>
      <textarea id={`${uid}-m`} className="input" rows={7} maxLength={10_000} value={text} disabled={busy} onChange={(e) => setText(e.target.value)} />
      {files.length > 0 && (
        <ul className="admin-files" aria-label="Attached files">
          {files.map((f) => (
            <li key={f.key} data-error={Boolean(f.error) || undefined}>
              <b aria-hidden="true">{extension(f.name).slice(0, 4)}</b>
              <span><strong>{f.name}</strong><small role={f.error ? "alert" : undefined}>{f.error ?? (f.token ? fileSize(f.size) : "Uploading…")}</small></span>
              <button type="button" aria-label={`Remove ${f.name}`} disabled={busy} onClick={() => setFiles((all) => all.filter((x) => x.key !== f.key))}>×</button>
            </li>
          ))}
        </ul>
      )}
      <div className="admin-answer-foot">
        <label className="btn btn-outline min-h-10 px-4 admin-attach">
          <input
            type="file" multiple className="sr-only" disabled={busy || files.length >= MAX_FILES} accept={Object.keys(TYPES).map((x) => `.${x}`).join(",")}
            onChange={(e) => { attach(e.target.files); e.target.value = ""; }}
          />
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m21 11-9 9a5.5 5.5 0 0 1-8-8l9-9a3.7 3.7 0 0 1 5.300 5.200l-9 9a1.800 1.800 0 0 1-2.600-2.600L15 6" /></svg>
          Attach files
        </label>
        <button type="button" className="btn min-h-10 px-4" disabled={busy || uploading || !written || !subject.trim() || total > MAX_TOTAL} onClick={send}>
          {busy ? "Sending…" : uploading ? "Uploading files…" : good.length ? `Send with ${good.length} ${good.length === 1 ? "file" : "files"}` : "Send answer"}
        </button>
      </div>
      {total > MAX_TOTAL && <p role="alert" className="text-xs text-danger">{`The files are ${fileSize(total)} together. An email can carry 15 MB: remove one.`}</p>}
      {message && <p role={message.ok ? "status" : "alert"} className={`text-sm ${message.ok ? "text-success" : "text-danger"}`}>{message.text}</p>}
      <p className="admin-answer-hint">PDF, photos (JPG, PNG, WebP), Word, Excel or PowerPoint. 10 MB for each file, 15 MB in all. You receive a copy in the OLIVED mailbox.</p>
    </section>
  );
}
