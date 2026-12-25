"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { renewWebsite } from "@/app/studio/(app)/director/actions";
import { covers } from "@/lib/closed-pages";
import { postJson } from "@/lib/studio/post";

type State = "VISIBLE" | "HIDDEN" | "REMOVED";
/** `kept`: visitors need this page, so it cannot be hidden. */
export type PageRow = { path: string; name: string; note?: string; kept: boolean };

const WEBSITE: [State, string][] = [["VISIBLE", "Shown"], ["HIDDEN", "Hidden"], ["REMOVED", "Deleted"]];
const PART: [State, string][] = [["VISIBLE", "Open"], ["REMOVED", "Closed"]];

/** Every page of the website and every part of the Studio, each with its switch. A change is saved at once. */
export function PagesManager({ website, studio, admin, states: first }: {
  website: { name: string; rows: PageRow[] }[];
  studio: PageRow[];
  admin: PageRow[];
  states: Record<string, State>;
}) {
  const router = useRouter();
  const [states, setStates] = useState(first);
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState("");
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);
  const [, startTransition] = useTransition();
  const stateOf = (path: string): State => states[path] ?? "VISIBLE";
  const closed = Object.keys(states).filter((path) => states[path] === "REMOVED");

  async function set(row: PageRow, state: State) {
    if (stateOf(row.path) === state) return;
    setSaving(row.path);
    setMessage(null);
    const result = await postJson("/director/pages", { path: row.path, state });
    if (result.ok) {
      setStates((now) => ({ ...now, [row.path]: state }));
      await renewWebsite().catch(() => {});
      setMessage({ text: `${row.name}: ${(row.path.startsWith("admin:") || row.path.startsWith("/studio/") ? PART : WEBSITE).find(([id]) => id === state)![1].toLowerCase()}. Saved.` });
      startTransition(() => router.refresh());
    } else setMessage({ text: result.error, bad: true });
    setSaving("");
  }

  const words = query.trim().toLowerCase();
  const line = (row: PageRow, options: [State, string][]) => {
    const above = closed.find((path) => path !== row.path && covers([path], row.path));
    return (
      <li key={row.path} className="dir-page" data-state={stateOf(row.path)}>
        <span className="grid min-w-0">
          <span className="truncate text-sm font-medium">{row.name}</span>
          <span className="truncate text-xs text-mid">{above ? `Deleted together with ${above}` : row.note ?? row.path}</span>
        </span>
        {row.kept ? <span className="admin-pill">Always shown</span> : (
          <span className="dir-switch" role="group" aria-label={row.name}>
            {options.map(([id, label]) => (
              <button key={id} type="button" aria-pressed={stateOf(row.path) === id} data-to={id} disabled={saving !== ""} onClick={() => set(row, id)}>{label}</button>
            ))}
          </span>
        )}
      </li>
    );
  };
  const groups = website
    .map((g) => ({ ...g, rows: words ? g.rows.filter((r) => `${r.name} ${r.path}`.toLowerCase().includes(words)) : g.rows }))
    .filter((g) => g.rows.length > 0);

  return (
    <div className="dir-pages">
      <div className="grid content-start gap-3">
        <div className="dir-bar">
          <h2 className="admin-box-title">Website pages</h2>
          <input className="input min-h-10 dir-find" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a page" aria-label="Find a page" />
        </div>
        <p className="dir-legend"><b>Hidden</b> leaves the menu, the footer and the search; its address still opens. <b>Deleted</b> closes the address too, and the pages under it; visitors go to the page above. You can bring both back. The menus follow a moment later.</p>
        {groups.length === 0 && <p className="admin-empty">No page matches.</p>}
        {groups.map((g) => {
          const changed = g.rows.filter((r) => stateOf(r.path) !== "VISIBLE").length;
          return (
            <details key={`${g.name}-${words ? "found" : "all"}`} className="admin-org" open={words !== ""}>
              <summary>
                <span className="font-semibold">{g.name}</span>
                <span className="admin-org-counts">{changed > 0 && <span className="admin-pill admin-pill-bad">{changed} not shown</span>}{g.rows.length} {g.rows.length === 1 ? "page" : "pages"}</span>
              </summary>
              <ul className="dir-list">{g.rows.map((r) => line(r, WEBSITE))}</ul>
            </details>
          );
        })}
      </div>
      <div className="grid content-start gap-3">
        <h2 className="admin-box-title dir-side-title">The Studio, for clients</h2>
        <ul className="dir-list">{studio.map((r) => line(r, PART))}</ul>
        <h2 className="admin-box-title">The dashboard, for admins</h2>
        <ul className="dir-list">{admin.map((r) => line(r, PART))}</ul>
      </div>
      {message && <p className={message.bad ? "dir-toast is-bad" : "dir-toast"} role={message.bad ? "alert" : "status"}>{message.text}</p>}
    </div>
  );
}
