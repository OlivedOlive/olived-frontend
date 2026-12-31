import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LogoutButton } from "@/components/studio/LogoutButton";
import { ResetSettings, SettingsPanels } from "@/components/studio/settings/SettingsPanels";
import { ReminderSettings, type Reminders as TeamReminders } from "@/components/studio/settings/ReminderSettings";
import { SettingsNav } from "@/components/studio/settings/SettingsNav";
import { SettingsLink, SettingsRow, SettingsSection, type SettingsKey } from "@/components/studio/settings/SettingsSection";
import { apiGet } from "@/lib/studio/api";
import { fmt } from "@/lib/studio/i18n/format";
import { getStudioI18n } from "@/lib/studio/i18n/server";
import type { Me } from "@/lib/studio/types";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getStudioI18n();
  return { title: m.meta.settings };
}

const SECTIONS: SettingsKey[] = ["language", "appearance", "editor", "notifications", "account", "help", "about"];
/** Editor shortcuts: the keys (the same in every language) and what they do. */
const SHORTCUTS = [
  ["Ctrl + Z", "undo"], ["Ctrl + Y", "redo"], ["Ctrl + C", "copy"], ["Ctrl + X", "cut"], ["Ctrl + V", "paste"],
  ["Ctrl + D", "duplicate"], ["Ctrl + A", "selectAll"], ["Delete", "remove"], ["← ↑ → ↓", "nudge"],
  ["Esc", "deselect"], ["Shift + click", "multi"], ["Alt + drag", "free"],
] as const;

/**
 * Every Studio setting on one page: language, appearance, the label editor and notifications (kept
 * in this browser), then links to the account pages, help, and the about box.
 */
export default async function SettingsPage() {
  const { m } = await getStudioI18n();
  const s = m.settings;
  return (
    <div className="set-page">
      <header className="set-hero">
        <Link href="/studio/designs" className="set-back">
          <span className="set-back-arrow" aria-hidden="true">←</span> {s.back}
        </Link>
        <div className="set-hero-main">
          <span className="set-hero-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
              <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
            </svg>
          </span>
          <div>
            <p className="set-hero-kicker">{m.common.studio}</p>
            <h1 className="set-hero-title">{s.title}</h1>
            <p className="set-lead">{s.lead}</p>
          </div>
        </div>
      </header>
      <div className="set-layout">
        <SettingsNav label={s.sections} back={s.back} items={SECTIONS.map((key) => ({ key, title: s[key].title }))} />
        <div className="set-main">
          <SettingsPanels reminders={<Suspense fallback={null}><Reminders /></Suspense>} />

          <SettingsSection id="account" title={s.account.title}
            lead={<Suspense fallback={m.common.loading}><SignedIn /></Suspense>}>
            <SettingsLink href="/studio/account" label={s.account.profile} hint={s.account.profileHint} />
            <SettingsLink href="/studio/account#company" label={s.account.company} hint={s.account.companyHint} />
            <SettingsLink href="/studio/account#password" label={s.account.password} hint={s.account.passwordHint} />
            <Suspense fallback={null}><TeamLink /></Suspense>
          </SettingsSection>

          <SettingsSection id="help" title={s.help.title} lead={s.help.lead}>
            <div className="set-links-grid">
              <SettingsLink href="/studio/help" label={s.help.guide} hint={s.help.guideHint} />
              <SettingsLink href="/studio/help#quick-start" label={s.help.start} hint={s.help.startHint} />
              <SettingsLink href="/studio/help#editor" label={s.help.editor} hint={s.help.editorHint} />
              <SettingsLink href="/studio/help#faq" label={s.help.faq} hint={s.help.faqHint} />
              <SettingsLink href="/studio/help#contact" label={s.help.contact} hint={s.help.contactHint} />
            </div>
            <h3 className="set-subtitle">{s.help.shortcuts}</h3>
            <dl className="set-keys">
              {SHORTCUTS.map(([keys, what]) => (
                <div key={what}>
                  <dt dir="ltr">{keys.split(" + ").map((key, index) => (
                    <span key={key}>{index > 0 && " + "}<kbd>{key}</kbd></span>
                  ))}</dt>
                  <dd>{s.help.keys[what]}</dd>
                </div>
              ))}
            </dl>
          </SettingsSection>

          <SettingsSection id="about" title={s.about.title} lead={s.about.lead}>
            <SettingsRow label={s.about.reset} hint={s.about.resetHint} control={<ResetSettings />} />
            <div className="set-about-end">
              <Link href="/" className="set-small">{s.about.website}</Link>
              <LogoutButton />
            </div>
          </SettingsSection>
        </div>
      </div>
    </div>
  );
}

async function SignedIn() {
  const [me, { m }] = await Promise.all([apiGet<Me>("/auth/me"), getStudioI18n()]);
  return <>{fmt(m.settings.account.lead, { name: me.user.name, email: me.user.email })}</>;
}

/** The reminders of requests without an answer: for the OLIVED team, and only while the requests are open to them. */
async function Reminders() {
  const me = await apiGet<Me>("/auth/me");
  if (me.role !== "OLIVED_ADMIN" && me.role !== "OLIVED_DIRECTOR") return null;
  const saved = await apiGet<TeamReminders>("/admin/enquiries/reminders").catch(() => null);
  return saved && <ReminderSettings saved={saved} />;
}

/** The team is a client company's; OLIVED staff are managed on the admin page. */
async function TeamLink() {
  const [me, { m }] = await Promise.all([apiGet<Me>("/auth/me"), getStudioI18n()]);
  if (me.role !== "CLIENT_ADMIN" && me.role !== "CLIENT_MEMBER") return null;
  return <SettingsLink href="/studio/account#team" label={m.settings.account.team} hint={m.settings.account.teamHint} />;
}
