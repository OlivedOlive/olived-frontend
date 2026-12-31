"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { dateTime } from "@/components/studio/AdminParts";
import { confirmDialog } from "@/components/studio/ConfirmDialog";
import { postJson } from "@/lib/studio/post";

export type ContentItem = { id: string; title: string; text?: string | null; note: string; by: string; createdAt: string; hidden: boolean; href?: string };
type Action = "hide" | "show" | "delete";
const DONE: Record<Action, string> = { hide: "Hidden", show: "Shown again", delete: "Deleted" };

/** One kind of content, with a box to choose many: hide, show again or delete for good. */
export function ContentManager({ kind, one, many, warning, canHide, items }: {
  kind: string;
  /** The words for one and for several, for example "design" and "designs". */
  one: string;
  many: string;
  /** What goes too when these are deleted. */
  warning: string;
  canHide: boolean;
  items: ContentItem[];
}) {
  const router = useRouter();
  const [chosen, setChosen] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);
  const [, startTransition] = useTransition();
  // A line that is no longer in the list cannot stay chosen.
  const marked = items.filter((item) => chosen.includes(item.id));
  const named = (n: number) => `${n} ${n === 1 ? one : many}`;

  async function change(action: Action, targets: ContentItem[]) {
    if (action === "delete") {
      const what = targets.length === 1 ? `“${targets[0].title}”` : named(targets.length);
      if (!(await confirmDialog(`Delete ${what} for good? ${warning} This cannot be undone.`, { confirmLabel: "Delete", danger: true }))) return;
    }
    setBusy(true);
    setMessage(null);
    const result = await postJson<{ changed: number }>(`/director/content/${kind}`, { action, ids: targets.map((t) => t.id) });
    setBusy(false);
    if (!result.ok) return setMessage({ text: result.error, bad: true });
    setChosen([]);
    setMessage({ text: `${DONE[action]}: ${named(result.data.changed)}.` });
    startTransition(() => router.refresh());
  }

  const toHide = marked.filter((item) => !item.hidden);
  const toShow = marked.filter((item) => item.hidden);
  return (
    <>
      <div className="dir-pick">
        <label>
          <input type="checkbox" checked={marked.length === items.length} ref={(box) => { if (box) box.indeterminate = marked.length > 0 && marked.length < items.length; }}
            onChange={(e) => setChosen(e.target.checked ? items.map((item) => item.id) : [])} />
          {marked.length > 0 ? `${marked.length} chosen` : "Choose all"}
        </label>
        {marked.length > 0 && (
          <span className="dir-pick-actions">
            {canHide && toHide.length > 0 && <button type="button" className="dir-button" disabled={busy} onClick={() => change("hide", toHide)}>Hide {toHide.length}</button>}
            {canHide && toShow.length > 0 && <button type="button" className="dir-button" disabled={busy} onClick={() => change("show", toShow)}>Show {toShow.length} again</button>}
            <button type="button" className="dir-button is-danger" disabled={busy} onClick={() => change("delete", marked)}>Delete {marked.length}</button>
          </span>
        )}
      </div>
      <ul className="grid gap-2">
        {items.map((item) => (
          <li key={item.id} className="dir-item" data-hidden={item.hidden || undefined} data-chosen={chosen.includes(item.id) || undefined}>
            <input type="checkbox" aria-label={`Choose ${item.title}`} checked={chosen.includes(item.id)}
              onChange={(e) => setChosen((now) => (e.target.checked ? [...now, item.id] : now.filter((id) => id !== item.id)))} />
            <div className="dir-item-body">
              <p className="dir-item-title">
                {item.href ? <Link href={item.href}>{item.title}</Link> : <span>{item.title}</span>}
                {item.hidden && <span className="admin-pill admin-pill-bad">Hidden</span>}
              </p>
              {item.text && <p className="dir-item-text">{item.text}</p>}
              <p className="dir-item-note">{item.note}</p>
            </div>
            <p className="dir-item-by">{item.by.split(" · ").map((line) => <span key={line}>{line}</span>)}<time dateTime={item.createdAt}>{dateTime(item.createdAt)}</time></p>
            <div className="dir-actions">
              {canHide && <button type="button" className="dir-button" disabled={busy} onClick={() => change(item.hidden ? "show" : "hide", [item])}>{item.hidden ? "Show again" : "Hide"}</button>}
              <button type="button" className="dir-button is-danger" disabled={busy} onClick={() => change("delete", [item])}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
      {message && <p className={message.bad ? "dir-toast is-bad" : "dir-toast"} role={message.bad ? "alert" : "status"}>{message.text}</p>}
    </>
  );
}
