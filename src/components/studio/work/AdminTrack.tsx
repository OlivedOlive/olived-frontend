"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { DateField } from "@/components/DateField";
import { postJson } from "@/lib/studio/post";
import { SAMPLE_STEPS, TRACK_STEPS, type Track, type TrackStep } from "@/lib/studio/types";
import type { PaperTarget } from "./OrderPapers";

const NAMES: Record<TrackStep, string> = { CONFIRMED: "Confirmed", PRODUCTION: "In preparation", LAB: "Lab check", SHIPPED: "Shipped", DELIVERED: "Delivered" };
const today = () => new Date().toISOString().slice(0, 10);

/** The OLIVED team moves an order to its next step. The administration is in English. */
export function AdminTrack({ target, track, sample = false, email }: { target: PaperTarget; track: Track | null; sample?: boolean; email: string }) {
  const router = useRouter();
  const steps = sample ? SAMPLE_STEPS : TRACK_STEPS;
  const [step, setStep] = useState<TrackStep | "">(track?.step ?? "");
  const [at, setAt] = useState(track?.step ? track.at[track.step] ?? "" : "");
  const [container, setContainer] = useState(track?.container ?? "");
  const [eta, setEta] = useState(track?.eta ?? "");
  const [note, setNote] = useState(track?.note ?? "");
  const [tell, setTell] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const choose = (next: TrackStep | "") => {
    setStep(next);
    setAt(next ? track?.at[next] ?? today() : "");
    if (!next) setTell(false);
  };

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    const result = await postJson<{ emailed: number }>(`/admin/tracks/${target}`, { step, at, container, eta, note, email: tell });
    setBusy(false);
    if (!result.ok) return setMessage({ ok: false, text: result.fields.at ?? result.error });
    setMessage(tell && !result.data.emailed ? { ok: false, text: "Saved, but the email could not be sent." } : { ok: true, text: tell ? "Saved and emailed" : "Saved" });
    setTell(false);
    router.refresh();
  }

  return (
    <details className="wk-more wk-track-admin">
      <summary>Update the steps · {track?.step ? NAMES[track.step] : "no step yet"}</summary>
      <form onSubmit={save} className="grid gap-3">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Step">
          {(["", ...steps] as const).map((s) => (
            <button key={s} type="button" className="admin-chip" aria-pressed={step === s} aria-current={step === s ? "true" : undefined} onClick={() => choose(s)}>{s ? NAMES[s] : "No step"}</button>
          ))}
        </div>
        <div className="wk-track-fields">
          <label className="studio-auth-field"><span>Day of this step</span><span className="studio-auth-input"><DateField kind="date" max={today()} value={at} disabled={!step} clearable={false} locale="en" onChange={setAt} /></span></label>
          <label className="studio-auth-field"><span>Expected arrival</span><span className="studio-auth-input"><DateField kind="date" value={eta} locale="en" onChange={setEta} /></span></label>
          <label className="studio-auth-field"><span>Container or parcel number</span><span className="studio-auth-input"><input value={container} maxLength={80} onChange={(e) => setContainer(e.target.value)} /></span></label>
        </div>
        <label className="studio-auth-field"><span>Message to the client <em className="studio-optional">(the client reads it)</em></span><span className="studio-auth-input"><textarea rows={2} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} /></span></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={tell} disabled={!step} onChange={(e) => setTell(e.target.checked)} />Send this news by email to {email}</label>
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className="btn min-h-9 px-4 text-sm" disabled={busy}>{busy ? "Saving…" : "Save the step"}</button>
          {message && <span role={message.ok ? "status" : "alert"} className={`text-sm ${message.ok ? "text-success" : "text-danger"}`}>{message.text}</span>}
        </div>
      </form>
    </details>
  );
}
