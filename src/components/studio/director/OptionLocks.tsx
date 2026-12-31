"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { confirmDialog } from "@/components/studio/ConfirmDialog";
import { postJson } from "@/lib/studio/post";

export type Access = "EVERYONE" | "TEAM" | "DIRECTOR";
export type OptionRow = { key: string; name: string; note: string; team: boolean; access: Access };

const LABEL: Record<Access, string> = { EVERYONE: "Everyone", TEAM: "Team", DIRECTOR: "Only me" };
const TO: Record<Access, string> = { EVERYONE: "VISIBLE", TEAM: "HIDDEN", DIRECTOR: "REMOVED" };

/** A lock for the whole Studio, and one for each of its options and buttons. A change counts at once. */
export function OptionLocks({ studio, groups }: { studio: OptionRow; groups: { name: string; rows: OptionRow[] }[] }) {
  const router = useRouter();
  const [access, setAccess] = useState(() => new Map([studio, ...groups.flatMap((g) => g.rows)].map((r) => [r.key, r.access])));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);
  const [, startTransition] = useTransition();
  const of = (row: OptionRow) => access.get(row.key) ?? "EVERYONE";

  async function set(row: OptionRow, next: Access) {
    if (of(row) === next) return;
    if (row.key === "studio" && next !== "EVERYONE") {
      const who = next === "TEAM" ? "Clients" : "Clients and admins";
      if (!(await confirmDialog(`Close the whole Studio? ${who} only see that it is closed, until you open it again. Nothing is deleted.`, { confirmLabel: "Close the Studio", danger: true }))) return;
    }
    setSaving(true);
    setMessage(null);
    const result = await postJson("/director/options", { key: row.key, access: next });
    setSaving(false);
    if (!result.ok) return setMessage({ text: result.error, bad: true });
    setAccess((now) => new Map(now).set(row.key, next));
    setMessage({ text: `${row.name}: ${LABEL[next].toLowerCase()}. Saved.` });
    startTransition(() => router.refresh());
  }

  const choices = (row: OptionRow) => (
    <span className="dir-switch" role="group" aria-label={row.name}>
      {(["EVERYONE", "TEAM", "DIRECTOR"] as const).filter((a) => a !== "TEAM" || !row.team).map((a) => (
        <button key={a} type="button" aria-pressed={of(row) === a} data-to={TO[a]} disabled={saving} onClick={() => void set(row, a)}>{row.team && a === "EVERYONE" ? "Admins" : LABEL[a]}</button>
      ))}
    </span>
  );
  return (
    <>
      <div className="dir-master" data-closed={of(studio) !== "EVERYONE" || undefined}>
        <span className="grid min-w-0">
          <strong>{of(studio) === "EVERYONE" ? "The Studio is open" : of(studio) === "TEAM" ? "The Studio is closed for clients" : "The Studio is open for you only"}</strong>
          <span>{studio.note}</span>
        </span>
        {choices(studio)}
      </div>
      <p className="dir-legend"><b>Team</b> keeps an option for OLIVED’s admins and reviewers. <b>Only me</b> takes it away from everybody else: the button disappears, and the server refuses it too where it has something to do there.</p>
      <div className="dir-locks">
        {groups.map((g) => (
          <section key={g.name} className="grid content-start gap-2">
            <h2 className="admin-box-title">{g.name}</h2>
            <ul className="dir-list">
              {g.rows.map((row) => (
                <li key={row.key} className="dir-page" data-state={TO[of(row)]}>
                  <span className="grid min-w-0"><span className="text-sm font-medium">{row.name}</span><span className="text-xs text-mid">{row.note}</span></span>
                  {choices(row)}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {message && <p className={message.bad ? "dir-toast is-bad" : "dir-toast"} role={message.bad ? "alert" : "status"}>{message.text}</p>}
    </>
  );
}
