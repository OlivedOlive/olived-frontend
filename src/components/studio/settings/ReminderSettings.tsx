"use client";

import { useState } from "react";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { fmt } from "@/lib/studio/i18n/format";
import { postJson } from "@/lib/studio/post";
import { Switch } from "./SettingsPanels";
import { SettingsRow } from "./SettingsSection";

/** `steps`: every day that can be chosen; `inbox`: where the emails go. */
export type Reminders = { bell: boolean; email: boolean; days: number[]; steps: number[]; inbox: string };

/** When and how the OLIVED team is reminded of a request without an answer. Kept on the server: one choice for the whole team. */
export function ReminderSettings({ saved }: { saved: Reminders }) {
  const { locale, m } = useStudioI18n();
  const t = m.settings.notifications.reminders;
  const [value, setValue] = useState(saved);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const inDays = new Intl.NumberFormat(locale, { style: "unit", unit: "day", unitDisplay: "long" });

  async function save(change: Partial<Reminders>) {
    if (busy) return;
    const before = value;
    const next = { ...value, ...change };
    setValue(next);
    setBusy(true);
    setMessage(null);
    const result = await postJson("/admin/enquiries/reminders", { bell: next.bell, email: next.email, days: next.days });
    setBusy(false);
    if (result.ok) return;
    setValue(before);
    setMessage({ ok: false, text: result.error });
  }
  async function test() {
    setBusy(true);
    setMessage(null);
    const result = await postJson("/admin/enquiries/reminders/test");
    setBusy(false);
    setMessage(result.ok ? { ok: true, text: fmt(t.tested, { email: value.inbox }) } : { ok: false, text: result.error });
  }

  return (
    <div className="set-remind" data-option="admin-reminders">
      <h3>{t.title}</h3>
      <p>{t.lead}</p>
      <SettingsRow id="set-remind-days" label={t.after}
        control={
          <div className="set-days" role="group" aria-labelledby="set-remind-days">
            {value.steps.map((d) => {
              const on = value.days.includes(d);
              return (
                <button key={d} type="button" aria-pressed={on} disabled={busy} onClick={() => void save({ days: on ? value.days.filter((x) => x !== d) : [...value.days, d] })}>
                  {inDays.format(d)}
                </button>
              );
            })}
          </div>
        } />
      <SettingsRow id="set-remind-bell" label={t.bell} hint={t.bellHint}
        control={<Switch labelledBy="set-remind-bell" on={value.bell} onChange={(bell) => void save({ bell })} />} />
      <SettingsRow id="set-remind-email" label={t.email} hint={fmt(t.emailHint, { email: value.inbox })}
        control={
          <div className="set-inline">
            <button type="button" className="set-small" disabled={busy} onClick={() => void test()}>{t.test}</button>
            <Switch labelledBy="set-remind-email" on={value.email} onChange={(email) => void save({ email })} />
          </div>
        } />
      {message && <p role={message.ok ? "status" : "alert"} className={message.ok ? "set-done" : "set-warn"}>{message.text}</p>}
    </div>
  );
}
