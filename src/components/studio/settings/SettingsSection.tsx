import Link from "next/link";
import type { ReactNode } from "react";

/** Line icons for the settings sections and the side menu. */
export const SETTINGS_ICONS = {
  language: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3.6 9h16.8M3.6 15h16.8M12 3c2.3 2.5 3.5 5.5 3.5 9s-1.2 6.5-3.5 9c-2.3-2.5-3.5-5.5-3.5-9s1.2-6.5 3.5-9z" />,
  appearance: <path d="M12 21a9 9 0 1 0 0-18v18zM12 3a9 9 0 0 1 0 18" />,
  editor: <path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4M14 20h6" />,
  notifications: <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0" />,
  account: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5" />,
  help: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.2a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.3-2.5 3.9M12 17h.01" />,
  about: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5h.01" />,
} as const;
export type SettingsKey = keyof typeof SETTINGS_ICONS;

export function SettingsIcon({ name }: { name: SettingsKey }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true">{SETTINGS_ICONS[name]}</svg>;
}

/** One card of the settings page: an icon, a title, a short line, then its settings. */
export function SettingsSection({ id, title, lead, children }: { id: SettingsKey; title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="set-card" data-key={id} aria-labelledby={`${id}-title`}>
      <header className="set-card-head">
        <span className="set-card-icon"><SettingsIcon name={id} /></span>
        <div>
          <h2 id={`${id}-title`} className="set-card-title">{title}</h2>
          {lead && <p className="set-card-lead">{lead}</p>}
        </div>
      </header>
      <div className="set-card-body">{children}</div>
    </section>
  );
}

/** A setting's name and its explanation, with the control at the end of the row. */
export function SettingsRow({ label, hint, control, id }: { label: string; hint?: ReactNode; control: ReactNode; id?: string }) {
  return (
    <div className="set-row">
      <div className="set-row-text">
        <span className="set-row-label" id={id}>{label}</span>
        {hint && <span className="set-row-hint">{hint}</span>}
      </div>
      <div className="set-row-control">{control}</div>
    </div>
  );
}

/** A link to another Studio page: its name and what is there, with an arrow. */
export function SettingsLink({ href, label, hint }: { href: string; label: string; hint?: string }) {
  return (
    <Link href={href} className="set-link">
      <span className="set-row-text">
        <span className="set-row-label">{label}</span>
        {hint && <span className="set-row-hint">{hint}</span>}
      </span>
      <span className="set-link-arrow" aria-hidden="true">→</span>
    </Link>
  );
}
