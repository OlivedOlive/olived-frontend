"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { confirmDialog } from "@/components/studio/ConfirmDialog";
import { postJson } from "@/lib/studio/post";
import { useSubmitType } from "@/lib/use-ready";
import type { Role } from "@/lib/studio/types";

type Person = { id: string; name: string; role: Role | null; blocked: boolean; logins: number; designs: number; colleagues: number };

const CLIENT: [Role, string][] = [["CLIENT_MEMBER", "Client"], ["CLIENT_ADMIN", "Client admin"]];
const TEAM: [Role, string][] = [["OLIVED_REVIEWER", "OLIVED reviewer"], ["OLIVED_ADMIN", "OLIVED admin"]];
const isTeam = (role: Role | null) => TEAM.some(([id]) => id === role);

/** Sends a change, then reads the page again; an error stays under the buttons. */
function useChange() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function change(path: string, body?: unknown) {
    setBusy(true);
    setError("");
    const result = await postJson(path, body);
    setBusy(false);
    if (result.ok) router.refresh();
    else setError(result.error);
    return result.ok;
  }
  return { busy, error, change };
}

/** What the director can do with one account: its role, its logins, blocking and deleting. */
export function PersonActions({ person }: { person: Person }) {
  const { busy, error, change } = useChange();
  const [deleting, setDeleting] = useState(false);
  const url = `/director/people/${encodeURIComponent(person.id)}`;

  async function setRole(role: Role) {
    const joins = isTeam(role) && !isTeam(person.role);
    if (joins && !(await confirmDialog(`Give ${person.name} access to the OLIVED team? They will see every client’s designs, and cannot become a client again.`, { confirmLabel: "Give access" }))) return;
    await change(`${url}/role`, { role });
  }
  async function block() {
    if (!person.blocked && !(await confirmDialog(`Block ${person.name}? They are logged out now and cannot log in until you unblock them.`, { confirmLabel: "Block", danger: true }))) return;
    await change(`${url}/block`, { blocked: !person.blocked });
  }

  return (
    <div className="dir-actions">
      {person.role && (
        <select className="input dir-role" aria-label={`Role of ${person.name}`} value={person.role} disabled={busy} onChange={(e) => setRole(e.target.value as Role)}>
          {(isTeam(person.role) ? TEAM : [...CLIENT, ...TEAM]).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      )}
      {person.logins > 0 && <button type="button" className="dir-button" disabled={busy} onClick={() => change(`${url}/logout`)}>Log out</button>}
      <button type="button" className="dir-button" disabled={busy} onClick={block}>{person.blocked ? "Unblock" : "Block"}</button>
      <button type="button" className="dir-button is-danger" disabled={busy} aria-expanded={deleting} onClick={() => setDeleting(!deleting)}>Delete</button>
      {deleting && (
        <div className="dir-confirm" role="group" aria-label={`Delete ${person.name}`}>
          <p>
            Delete <strong>{person.name}</strong> for good? This cannot be undone.
            {person.designs > 0 && ` The account made ${person.designs} design${person.designs === 1 ? "" : "s"}; deleting them also deletes their orders and documents.`}
          </p>
          <div>
            <button type="button" className="btn bg-danger" disabled={busy} onClick={() => change(`${url}/delete`, { designs: "delete" })}>
              {busy ? "Deleting…" : person.designs > 0 ? "Delete account and designs" : "Delete account"}
            </button>
            {person.designs > 0 && person.colleagues > 0 && (
              <button type="button" className="btn btn-outline" disabled={busy} onClick={() => change(`${url}/delete`, { designs: "keep" })}>Delete account, keep designs</button>
            )}
            <button type="button" className="btn btn-outline" disabled={busy} onClick={() => setDeleting(false)}>Cancel</button>
          </div>
        </div>
      )}
      {error && <p role="alert" className="dir-error">{error}</p>}
    </div>
  );
}

export function DeleteCompany({ id, name, designs }: { id: string; name: string; designs: number }) {
  const { busy, error, change } = useChange();
  async function remove() {
    const question = `Delete the company ${name} for good?${designs > 0 ? ` Its ${designs} design${designs === 1 ? "" : "s"}, orders and documents go too.` : ""}`;
    if (await confirmDialog(question, { confirmLabel: "Delete", danger: true })) await change(`/director/companies/${encodeURIComponent(id)}/delete`);
  }
  return (
    <div className="dir-actions">
      <button type="button" className="dir-button is-danger" disabled={busy} onClick={remove}>{busy ? "Deleting…" : "Delete"}</button>
      {error && <p role="alert" className="dir-error">{error}</p>}
    </div>
  );
}

/** A new admin or reviewer. The first password is shown once, to pass on. */
export function AddStaff() {
  const router = useRouter();
  const submitType = useSubmitType();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [made, setMade] = useState<{ email: string; password: string } | null>(null);
  const [copied, setCopied] = useState(false);

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError("");
    setMade(null);
    setCopied(false);
    const result = await postJson<{ email: string; password: string }>("/director/people", Object.fromEntries(new FormData(form)));
    setBusy(false);
    if (!result.ok) return setError(Object.values(result.fields)[0] ?? result.error);
    setMade(result.data);
    form.reset();
    router.refresh();
  }

  return (
    <details className="admin-org">
      <summary><span className="font-semibold">＋ Add someone to the OLIVED team</span></summary>
      <form className="dir-add" onSubmit={add}>
        <input className="input min-h-10" name="name" required maxLength={120} placeholder="Name" aria-label="Name" autoComplete="off" />
        <input className="input min-h-10" name="email" type="email" required maxLength={254} placeholder="Email" aria-label="Email" autoComplete="off" />
        <select className="input min-h-10" name="role" aria-label="Role" defaultValue="OLIVED_REVIEWER">
          {TEAM.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
        <button type={submitType} className="btn min-h-10" disabled={busy}>{busy ? "Adding…" : "Add"}</button>
      </form>
      {error && <p role="alert" className="dir-error pt-2">{error}</p>}
      {made && (
        <div className="studio-team-link mt-3" role="status">
          <p className="text-sm">Account made for <strong>{made.email}</strong>. Pass on this first password; it is shown only once.</p>
          <p className="flex flex-wrap items-center gap-2">
            <code className="dir-password">{made.password}</code>
            <button type="button" className="dir-button" onClick={() => navigator.clipboard.writeText(made.password).then(() => setCopied(true), () => {})}>{copied ? "Copied" : "Copy"}</button>
          </p>
        </div>
      )}
    </details>
  );
}
