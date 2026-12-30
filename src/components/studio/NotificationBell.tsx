"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import type { StudioLocale } from "@/lib/studio/i18n/config";
import { plur, timeAgo } from "@/lib/studio/i18n/format";
import { alertFromPage, connectDevice, playChime, setAlerts, useAlertPermission } from "@/lib/studio/device-alerts";
import { postJson } from "@/lib/studio/post";
import { getPreferences, usePreferences } from "@/lib/studio/preferences";

export type StudioNotification = {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  readAt: string | null;
  createdAt: string;
};

const POLL_MS = 30_000;
/** A small line icon per kind of news. */
const ICON: Record<string, React.ReactNode> = {
  "design.submitted": <path d="M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h4" />,
  "design.approved": <path d="M5 12.5l4.2 4.2L19 7" />,
  "design.changes": <path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />,
  "design.message": <path d="M4 5h16v11H9l-5 4z" />,
  "enquiry.new": <path d="M4 6h16v12H4zM4 7l8 6 8-6" />,
  "enquiry.waiting": <path d="M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4.500l3 2" />,
};
const TONE: Record<string, string> = { "design.submitted": "review", "design.approved": "approved", "design.changes": "changes", "design.message": "message", "enquiry.new": "review", "enquiry.waiting": "changes" };

/** "3 min ago", "yesterday", or the date, in the reader's language. Shown only once loaded in the browser. */
export function useAgo() {
  const { locale, m } = useStudioI18n();
  return (value: string) => timeAgo(value, locale as StudioLocale, m.notes.justNow);
}

/** Loads the signed-in user's notifications and keeps them fresh. */
export function useNotifications(take = 15) {
  const [items, setItems] = useState<StudioNotification[] | null>(null);
  const [unread, setUnread] = useState(0);
  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/studio/notifications?take=${take}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { notifications: StudioNotification[]; unread: number };
      setItems(data.notifications);
      setUnread(data.unread);
    } catch {
      // Offline for a moment: the next poll tries again.
    }
  }, [take]);
  useEffect(() => {
    const first = setTimeout(load, 0);
    const timer = setInterval(load, POLL_MS);
    const onFocus = () => void load();
    window.addEventListener("focus", onFocus);
    return () => { clearTimeout(first); clearInterval(timer); window.removeEventListener("focus", onFocus); };
  }, [load]);
  const markRead = useCallback(async (ids?: string[]) => {
    setItems((list) => list?.map((n) => (!ids || ids.includes(n.id) ? { ...n, readAt: n.readAt ?? new Date().toISOString() } : n)) ?? null);
    setUnread((count) => (ids ? Math.max(0, count - ids.length) : 0));
    await postJson("/notifications/read", ids ? { ids } : {});
    void load();
  }, [load]);
  return { items, unread, markRead, reload: load };
}

/** One notification row: icon by kind, title, message, time; unread ones marked. */
export function NotificationItem({ item, onOpen }: { item: StudioNotification; onOpen: (item: StudioNotification) => void }) {
  const { m } = useStudioI18n();
  const ago = useAgo();
  return (
    <button type="button" className="studio-note" data-unread={!item.readAt} data-tone={TONE[item.type] ?? "message"} onClick={() => onOpen(item)}>
      <span className="studio-note-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24">{ICON[item.type] ?? ICON["design.message"]}</svg>
      </span>
      <span className="studio-note-text">
        <span className="studio-note-title">{item.title}</span>
        {item.body && <span className="studio-note-body">{item.body}</span>}
        <span className="studio-note-time">{ago(item.createdAt)}</span>
      </span>
      {!item.readAt && <span className="studio-note-dot" aria-label={m.notes.unreadDot} />}
    </button>
  );
}

/** The bell in the top bar: the unread count, and the latest notifications in a panel. */
export function NotificationBell() {
  const router = useRouter();
  const { locale, m } = useStudioI18n();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const { items, unread, markRead } = useNotifications();
  const permission = useAlertPermission();
  const { desktopAlerts } = usePreferences();
  // A new login on a browser with alerts: the server learns that they now belong to this one.
  useEffect(() => { if (getPreferences().desktopAlerts) void connectDevice(); }, []);
  // News that arrives after the page opened: an alert and a chime, if the settings ask for them.
  const known = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!items) return;
    const fresh = known.current ? items.filter((n) => !n.readAt && !known.current!.has(n.id)) : [];
    known.current = new Set(items.map((n) => n.id));
    if (!fresh.length) return;
    const prefs = getPreferences();
    if (prefs.sound) playChime();
    const [first] = fresh;
    if (fresh.length === 1) alertFromPage(first!.title, first!.body, first!.link);
    else alertFromPage(plur(locale, m.notes.bellUnread, fresh.length), first!.title, "/studio/notifications");
  }, [items, locale, m]);

  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !box.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", close);
    return () => { window.removeEventListener("pointerdown", close); window.removeEventListener("keydown", close); };
  }, [open]);

  function openItem(item: StudioNotification) {
    if (!item.readAt) void markRead([item.id]);
    setOpen(false);
    if (item.link) router.push(item.link);
  }

  return (
    <div className="studio-bell-wrap" ref={box}>
      <button type="button" className="studio-bell" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-haspopup="dialog"
        aria-label={unread ? plur(locale, m.notes.bellUnread, unread) : m.notes.title}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0" /></svg>
        {unread > 0 && <span className="studio-bell-count">{unread > 99 ? "99+" : unread}</span>}
      </button>
      {open && (
        <div className="studio-bell-panel" role="dialog" aria-label={m.notes.title}>
          <div className="studio-bell-head">
            <strong>{m.notes.title}</strong>
            {unread > 0 && <button type="button" onClick={() => void markRead()}>{m.notes.markAll}</button>}
          </div>
          {!desktopAlerts && (permission === "default" || permission === "granted") && (
            <div className="studio-bell-offer">
              <span><strong>{m.settings.notifications.desktop}</strong>{m.settings.notifications.desktopHint}</span>
              <button type="button" onClick={() => void setAlerts(true)}>{m.settings.notifications.allow}</button>
            </div>
          )}
          <div className="studio-bell-list">
            {items === null ? <p className="studio-bell-empty">{m.common.loading}</p>
              : items.length === 0 ? <p className="studio-bell-empty">{m.notes.bellEmpty}</p>
              : items.map((item) => <NotificationItem key={item.id} item={item} onOpen={openItem} />)}
          </div>
          <Link href="/studio/notifications" className="studio-bell-all" onClick={() => setOpen(false)}>{m.notes.seeAll} <span className="studio-arrow" aria-hidden="true">→</span></Link>
        </div>
      )}
    </div>
  );
}
