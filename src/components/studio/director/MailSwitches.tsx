"use client";

import { useState, type FormEvent } from "react";
import { confirmDialog } from "@/components/studio/ConfirmDialog";
import { Switch } from "@/components/studio/settings/SettingsPanels";
import { postJson } from "@/lib/studio/post";
import { useSubmitType } from "@/lib/use-ready";

export type MailControl = { all: boolean; off: string[]; addresses: string[] };

/** The emails of the whole project: all of them, each kind, and the addresses that are shut out. */
export function MailSwitches({ saved, kinds }: { saved: MailControl; kinds: { key: string; name: string; note: string }[] }) {
  const submitType = useSubmitType();
  const [value, setValue] = useState(saved);
  const [busy, setBusy] = useState(false);
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);

  async function save(change: Partial<MailControl>, done: string) {
    if (busy) return false;
    setBusy(true);
    setMessage(null);
    const result = await postJson<MailControl>("/director/emails", { all: value.all, off: value.off, addresses: value.addresses, ...change });
    setBusy(false);
    if (result.ok) setValue({ all: result.data.all, off: result.data.off, addresses: result.data.addresses });
    setMessage(result.ok ? { text: done } : { text: Object.values(result.fields)[0] ?? result.error, bad: true });
    return result.ok;
  }
  async function toggleAll(on: boolean) {
    if (!on && !(await confirmDialog("Stop every email of the project? Requests are still saved in the Studio, but nobody gets an email. Only the security codes still leave.", { confirmLabel: "Stop all emails", danger: true }))) return;
    await save({ all: !on }, on ? "Emails are on again." : "All emails are stopped.");
  }
  async function toggle(kind: { key: string; name: string }, on: boolean) {
    if (kind.key === "code" && !on && !(await confirmDialog("Stop the security codes? Admins cannot log in and nobody can reset a password until you turn them on again. Your own codes still arrive.", { confirmLabel: "Stop the codes", danger: true }))) return;
    await save({ off: on ? value.off.filter((k) => k !== kind.key) : [...value.off, kind.key] }, `${kind.name}: ${on ? "on" : "stopped"}. Saved.`);
  }
  async function block(event: FormEvent) {
    event.preventDefault();
    const entry = address.trim().toLowerCase();
    if (entry && await save({ addresses: [...value.addresses, entry] }, `${entry} is blocked.`)) setAddress("");
  }

  return (
    <>
      <div className="dir-master" data-closed={value.all || undefined}>
        <span className="grid min-w-0">
          <strong id="mail-all">{value.all ? "All emails are stopped" : "Emails are on"}</strong>
          <span>One switch for every email of the website and the Studio. The security codes have their own switch below.</span>
        </span>
        <Switch labelledBy="mail-all" on={!value.all} onChange={(on) => void toggleAll(on)} />
      </div>
      <div className="dir-locks">
        <section className="grid content-start gap-2">
          <h2 className="admin-box-title">Each kind of email</h2>
          <ul className="dir-list">
            {kinds.map((kind) => {
              const stopped = value.off.includes(kind.key) || (value.all && kind.key !== "code");
              return (
                <li key={kind.key} className="dir-page" data-state={stopped ? "REMOVED" : "VISIBLE"}>
                  <span className="grid min-w-0"><span className="text-sm font-medium" id={`mail-${kind.key}`}>{kind.name}</span><span className="text-xs text-mid">{kind.note}</span></span>
                  {value.all && kind.key !== "code" ? <span className="admin-pill admin-pill-bad">Stopped</span>
                    : <Switch labelledBy={`mail-${kind.key}`} on={!stopped} onChange={(on) => void toggle(kind, on)} />}
                </li>
              );
            })}
          </ul>
        </section>
        <section className="grid content-start gap-2">
          <h2 className="admin-box-title">Blocked addresses</h2>
          <p className="dir-legend">A blocked address gets no email, cannot log in or sign up, and cannot send a form. Write <b>@example.com</b> to block everybody there.</p>
          <form className="dir-search is-start" onSubmit={block}>
            <input className="input min-h-10" value={address} onChange={(e) => setAddress(e.target.value)} maxLength={254} placeholder="name@example.com" aria-label="Address to block" autoComplete="off" spellCheck={false} />
            <button type={submitType} className="btn min-h-10" disabled={busy || !address.trim()}>Block</button>
          </form>
          {value.addresses.length === 0 ? <p className="admin-empty">No address is blocked.</p> : (
            <ul className="dir-list">
              {value.addresses.map((one) => (
                <li key={one} className="dir-page">
                  <span className="min-w-0 truncate text-sm font-medium">{one}</span>
                  <button type="button" className="dir-button" disabled={busy} onClick={() => void save({ addresses: value.addresses.filter((a) => a !== one) }, `${one} is open again.`)}>Unblock</button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      {message && <p className={message.bad ? "dir-toast is-bad" : "dir-toast"} role={message.bad ? "alert" : "status"}>{message.text}</p>}
    </>
  );
}
