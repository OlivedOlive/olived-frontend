"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { NotificationItem, useAgo, useNotifications, type StudioNotification } from "@/components/studio/NotificationBell";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import type { StudioLocale } from "@/lib/studio/i18n/config";
import { fmt, intlLocale } from "@/lib/studio/i18n/format";
import type { Messages } from "@/lib/studio/i18n/messages/en";
import { resetPins, setPins, usePins } from "@/lib/studio/pins";
import { postJson } from "@/lib/studio/post";
import { useRouter } from "next/navigation";

type Message = {
  id: string; authorName: string; fromStaff: boolean; body: string; createdAt: string;
  pinX?: number | null; pinY?: number | null; resolvedAt?: string | null;
};

/**
 * The conversation about one design between the client and the OLIVED team. `path` is the API path of the
 * design for this side: "/designs/ID" for the client, "/admin/designs/ID" for the OLIVED team.
 */
export function DesignMessages({ path, side, canWrite = true }: { path: string; side: "client" | "staff"; canWrite?: boolean }) {
  const { m: t } = useStudioI18n();
  const ago = useAgo();
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const pins = usePins();

  // The label preview on the same page shows the pinned comments and lets this side pin new ones.
  useEffect(() => {
    setPins({ enabled: canWrite });
    return () => resetPins();
  }, [canWrite]);
  const numbers = new Map<string, number>();
  (messages ?? []).filter((item) => item.pinX != null && item.pinY != null).forEach((item, index) => numbers.set(item.id, index + 1));
  useEffect(() => {
    setPins({
      pins: (messages ?? []).filter((item) => numbers.has(item.id)).map((item) => ({
        id: item.id, n: numbers.get(item.id)!, x: item.pinX!, y: item.pinY!, resolved: Boolean(item.resolvedAt), body: item.body,
      })),
    });
  }, [messages]); // eslint-disable-line react-hooks/exhaustive-deps
  // A spot was just picked on the label: write the comment for it.
  useEffect(() => { if (pins.pending) field.current?.focus(); }, [pins.pending]);
  // A pin picked on the label shows its message.
  useEffect(() => {
    if (pins.active) list.current?.querySelector(`[data-id="${pins.active}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [pins.active]);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/studio${path}/messages`, { cache: "no-store" });
      if (res.ok) setMessages(((await res.json()) as { messages: Message[] }).messages);
    } catch {
      // The next refresh tries again.
    }
  }, [path]);
  useEffect(() => {
    const first = setTimeout(load, 0);
    const timer = setInterval(load, 20_000);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, [load]);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [messages?.length]);

  async function send() {
    const body = text.trim();
    if (!body) return;
    setBusy(true);
    setError("");
    const pin = pins.pending;
    const result = await postJson<{ message: Message }>(`${path}/messages`, { body, ...(pin ? { pin } : {}) });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setText("");
    setMessages((list) => [...(list ?? []), result.data.message]);
    if (pin) setPins({ pending: null, active: result.data.message.id });
  }

  async function resolve(message: Message) {
    const result = await postJson<{ message: Message }>(`${path}/messages/${message.id}/resolve`, { resolved: !message.resolvedAt });
    if (!result.ok) return setError(result.error);
    setMessages((current) => (current ?? []).map((item) => (item.id === message.id ? result.data.message : item)));
  }

  const resolvedCount = (messages ?? []).filter((item) => numbers.has(item.id) && item.resolvedAt).length;

  const mine = (m: Message) => (side === "staff" ? m.fromStaff : !m.fromStaff);
  return (
    <section id="messages" className="studio-thread" aria-label={t.thread.region}>
      <div className="studio-thread-head">
        <strong>{side === "staff" ? t.thread.withClient : t.thread.withTeam}</strong>
        <span>{side === "staff" ? t.thread.clientTold : t.thread.teamTold}</span>
      </div>
      {resolvedCount > 0 && (
        <button type="button" className="studio-thread-toggle" onClick={() => setPins((s) => ({ showResolved: !s.showResolved }))}>
          {pins.showResolved ? t.thread.hideResolved : fmt(t.thread.showResolved, { n: resolvedCount })}
        </button>
      )}
      <div className="studio-thread-list" ref={list}>
        {messages === null ? <p className="studio-thread-empty">{t.common.loading}</p>
          : messages.length === 0 ? (
            <p className="studio-thread-empty">
              {side === "staff" ? t.thread.emptyStaff : t.thread.emptyClient}
            </p>
          ) : messages.filter((m) => pins.showResolved || !(numbers.has(m.id) && m.resolvedAt)).map((m) => {
            const n = numbers.get(m.id);
            return (
              <div key={m.id} data-id={m.id} className="studio-bubble" data-mine={mine(m)} data-staff={m.fromStaff}
                data-pinned={n ? true : undefined} data-resolved={m.resolvedAt ? true : undefined} data-active={pins.active === m.id || undefined}>
                <span className="studio-bubble-meta">
                  {n && (
                    <button type="button" className="studio-pin-badge" onClick={() => setPins({ active: m.id })} aria-label={fmt(t.thread.pinLabel, { n, text: "" })}>{n}</button>
                  )}
                  {m.fromStaff ? `${m.authorName} · OLIVED` : m.authorName} · {ago(m.createdAt)}
                  {m.resolvedAt && <span className="studio-pin-done"> · ✓ {t.thread.resolved}</span>}
                </span>
                <p>{m.body}</p>
                {n && canWrite && (
                  <button type="button" className="studio-pin-resolve" onClick={() => void resolve(m)}>{m.resolvedAt ? t.thread.reopen : `✓ ${t.thread.resolve}`}</button>
                )}
              </div>
            );
          })}
        <div ref={end} />
      </div>
      {canWrite && (
        <form className="studio-thread-form" onSubmit={(e) => { e.preventDefault(); void send(); }}>
          {pins.pending ? (
            <span className="studio-pin-chip">
              <span className="studio-pin-badge" aria-hidden="true">{numbers.size + 1}</span>
              {fmt(t.thread.pinned, { n: numbers.size + 1 })}
              <button type="button" onClick={() => setPins({ pending: null })}>{t.thread.removePin}</button>
            </span>
          ) : pins.placing ? (
            <span className="studio-pin-chip" data-placing>
              📍 {t.thread.placing}
              <button type="button" onClick={() => setPins({ placing: false })}>{t.thread.cancel}</button>
            </span>
          ) : null}
          <textarea ref={field} className="input py-2" rows={2} maxLength={4000} value={text} placeholder={t.thread.placeholder} aria-label={t.thread.label}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); void send(); } }} />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex flex-wrap items-center gap-2">
              {!pins.pending && !pins.placing && (
                <button type="button" className="studio-pin-start" onClick={() => setPins({ placing: true, active: null })} title={t.thread.pinTitle}>📍 {t.thread.pin}</button>
              )}
              <span className="text-xs text-mid">{t.thread.hint}</span>
            </span>
            <button type="submit" className="studio-cta min-h-10" disabled={busy || !text.trim()}>{busy ? t.common.sending : t.thread.send}</button>
          </div>
          {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        </form>
      )}
    </section>
  );
}

/** The full list of the user's notifications, with an unread filter. */
export function NotificationsList() {
  const router = useRouter();
  const { locale, m } = useStudioI18n();
  const t = m.notes;
  const { items, unread, markRead } = useNotifications(100);
  const [only, setOnly] = useState<"all" | "unread">("all");
  const shown = (items ?? []).filter((n) => only === "all" || !n.readAt);
  const groups = groupByDay(shown, locale, t);
  function open(item: StudioNotification) {
    if (!item.readAt) void markRead([item.id]);
    if (item.link) router.push(item.link);
  }
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="studio-segment" aria-label={t.filter}>
          <button type="button" aria-pressed={only === "all"} onClick={() => setOnly("all")}>{t.all}</button>
          <button type="button" aria-pressed={only === "unread"} onClick={() => setOnly("unread")}>{t.unread}{unread ? ` (${unread})` : ""}</button>
        </div>
        {unread > 0 && <button type="button" className="btn btn-outline min-h-10" onClick={() => void markRead()}>{t.markAll}</button>}
      </div>
      <div className="studio-notes-page">
        {items === null ? <p className="studio-bell-empty">{m.common.loading}</p>
          : shown.length === 0 ? (
            <div className="studio-notes-empty">
              <span aria-hidden="true">{only === "unread" ? "✓" : "🔔"}</span>
              <strong>{only === "unread" ? t.caughtUp : t.noneYet}</strong>
              <p>{only === "unread" ? t.caughtUpText : t.noneYetText}</p>
            </div>
          )
          : groups.map(([day, list]) => (
            <section key={day} aria-label={day}>
              <h2 className="studio-notes-day">{day}</h2>
              {list.map((item) => <NotificationItem key={item.id} item={item} onOpen={open} />)}
            </section>
          ))}
      </div>
    </div>
  );
}

/** "Today", "Yesterday", the weekday this week, then the date: the list reads like an inbox. */
function dayLabel(value: string, locale: StudioLocale, t: Messages["notes"], now = new Date()) {
  const start = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((start(now) - start(new Date(value))) / 86_400_000);
  if (days <= 0) return t.today;
  if (days === 1) return t.yesterday;
  const tag = intlLocale(locale);
  if (days < 7) return new Date(value).toLocaleDateString(tag, { weekday: "long" });
  return new Date(value).toLocaleDateString(tag, { day: "numeric", month: "long", year: days > 300 ? "numeric" : undefined });
}

function groupByDay(list: StudioNotification[], locale: StudioLocale, t: Messages["notes"]): [string, StudioNotification[]][] {
  const groups = new Map<string, StudioNotification[]>();
  for (const item of list) {
    const label = dayLabel(item.createdAt, locale, t);
    groups.set(label, [...(groups.get(label) ?? []), item]);
  }
  return [...groups.entries()];
}
