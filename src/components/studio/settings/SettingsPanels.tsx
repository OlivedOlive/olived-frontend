"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { LanguageSwitcher } from "@/components/studio/LanguageSwitcher";
import { alertPermission, playChime, showAlert } from "@/lib/studio/alerts";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { fmt } from "@/lib/studio/i18n/format";
import { resetPreferences, setPreferences, usePreferences, type StudioPreferences, type ThemeChoice } from "@/lib/studio/preferences";
import { SettingsRow, SettingsSection } from "./SettingsSection";

const PERMISSION_EVENT = "olived-alert-permission";
const subscribePermission = (onChange: () => void) => {
  window.addEventListener(PERMISSION_EVENT, onChange);
  window.addEventListener("focus", onChange);
  return () => { window.removeEventListener(PERMISSION_EVENT, onChange); window.removeEventListener("focus", onChange); };
};

/** An on/off switch. */
function Switch({ on, onChange, labelledBy }: { on: boolean; onChange: (on: boolean) => void; labelledBy: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-labelledby={labelledBy} className="set-switch" onClick={() => onChange(!on)}>
      <span className="set-switch-knob" aria-hidden="true" />
    </button>
  );
}

const THEMES: ThemeChoice[] = ["light", "dark", "system"];
const NUDGES: StudioPreferences["nudge"][] = [0.5, 1, 2];

/** The settings kept in this browser: language, appearance, editor and notifications. */
export function SettingsPanels() {
  const { locale, m } = useStudioI18n();
  const s = m.settings;
  const prefs = usePreferences();
  const permission = useSyncExternalStore(subscribePermission, alertPermission, () => "default" as const);
  const set = (change: Partial<StudioPreferences>) => setPreferences(change);
  const switchRow = (key: "largeText" | "reduceMotion" | "guides" | "snap" | "warnOutlines" | "sound", label: string, hint: string, after?: (on: boolean) => void) => (
    <SettingsRow id={`set-${key}`} label={label} hint={hint}
      control={<Switch labelledBy={`set-${key}`} on={prefs[key]} onChange={(on) => { set({ [key]: on }); after?.(on); }} />} />
  );

  async function toggleAlerts(on: boolean) {
    if (!on) { set({ desktopAlerts: false }); return; }
    let state = alertPermission();
    if (state === "default") state = await Notification.requestPermission();
    window.dispatchEvent(new Event(PERMISSION_EVENT));
    set({ desktopAlerts: state === "granted" });
  }

  return (
    <>
      <SettingsSection id="language" title={s.language.title} lead={s.language.lead}>
        <div className="set-language">
          <LanguageSwitcher />
        </div>
        <p className="set-note">{s.language.note}</p>
      </SettingsSection>

      <SettingsSection id="appearance" title={s.appearance.title} lead={s.appearance.lead}>
        <div className="set-themes" role="radiogroup" aria-label={s.appearance.theme}>
          {THEMES.map((theme) => (
            <button key={theme} type="button" role="radio" aria-checked={prefs.theme === theme} className="set-theme" data-theme-preview={theme}
              onClick={() => set({ theme })}>
              <span className="set-theme-preview" aria-hidden="true">
                <span className="tp-top"><i /><i /><i /></span>
                <span className="tp-body">
                  <span className="tp-side"><i /><i /><i /></span>
                  <span className="tp-card"><i /><i className="short" /><b /></span>
                </span>
              </span>
              <span className="set-theme-name">
                <span className="set-theme-check" aria-hidden="true">✓</span>
                {s.appearance[theme]}
              </span>
            </button>
          ))}
        </div>
        {prefs.theme === "system" && <p className="set-note">{s.appearance.systemHint}</p>}
        {switchRow("largeText", s.appearance.largeText, s.appearance.largeTextHint)}
        {switchRow("reduceMotion", s.appearance.reduceMotion, s.appearance.reduceMotionHint)}
      </SettingsSection>

      <SettingsSection id="editor" title={s.editor.title} lead={s.editor.lead}>
        {switchRow("guides", s.editor.guides, s.editor.guidesHint)}
        {switchRow("snap", s.editor.snap, s.editor.snapHint)}
        <SettingsRow id="set-nudge" label={s.editor.nudge} hint={s.editor.nudgeHint}
          control={
            <div className="set-segments" role="radiogroup" aria-labelledby="set-nudge">
              {NUDGES.map((n) => (
                <button key={n} type="button" role="radio" aria-checked={prefs.nudge === n} onClick={() => set({ nudge: n })}>
                  {fmt(s.editor.mm, { n: n.toLocaleString(locale) })}
                </button>
              ))}
            </div>
          } />
        {switchRow("warnOutlines", s.editor.warn, s.editor.warnHint)}
      </SettingsSection>

      <SettingsSection id="notifications" title={s.notifications.title} lead={s.notifications.lead}>
        <SettingsRow id="set-desktop" label={s.notifications.desktop}
          hint={permission === "denied" ? <span className="set-warn">{s.notifications.blocked}</span>
            : permission === "unsupported" ? s.notifications.unsupported : s.notifications.desktopHint}
          control={
            <div className="set-inline">
              {prefs.desktopAlerts && permission === "granted" && (
                <button type="button" className="set-small" onClick={() => showAlert(m.common.studio, s.notifications.testBody)}>{s.notifications.test}</button>
              )}
              <Switch labelledBy="set-desktop" on={prefs.desktopAlerts && permission === "granted"} onChange={(on) => void toggleAlerts(on)} />
            </div>
          } />
        {switchRow("sound", s.notifications.sound, s.notifications.soundHint, (on) => { if (on) playChime(); })}
        <SettingsRow label={s.notifications.email} hint={s.notifications.emailHint}
          control={<Link href="/studio/notifications" className="set-small">{s.notifications.open}</Link>} />
      </SettingsSection>
    </>
  );
}

/** Puts every setting of this browser back to its default. */
export function ResetSettings() {
  const { m } = useStudioI18n();
  const [done, setDone] = useState(false);
  return (
    <div className="set-inline">
      {done && <span className="set-done" role="status">✓ {m.settings.about.resetDone}</span>}
      <button type="button" className="set-small" onClick={() => { resetPreferences(); setDone(true); }}>{m.settings.about.reset}</button>
    </div>
  );
}
