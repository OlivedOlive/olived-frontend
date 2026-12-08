"use client";

import { confirmDialog } from "@/components/studio/ConfirmDialog";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { fmt, intlLocale } from "@/lib/studio/i18n/format";
import { postJson } from "@/lib/studio/post";

export type TeamRole = "CLIENT_ADMIN" | "CLIENT_MEMBER";
export type Team = {
  canManage: boolean;
  members: { id: string; name: string; email: string; username: string | null; avatarUrl: string | null; role: TeamRole; joinedAt: string }[];
  invitations: { id: string; email: string; role: TeamRole; expiresAt: string; createdAt: string }[];
};

const ROLES: TeamRole[] = ["CLIENT_MEMBER", "CLIENT_ADMIN"];

/**
 * The company's people. Everyone sees the list; the company's admin also invites colleagues, changes roles,
 * removes people and cancels invitations. Each change reloads the list from the server.
 */
export function TeamSection({ team, meId }: { team: Team; meId: string }) {
  const { locale, m } = useStudioI18n();
  const t = m.team;
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<TeamRole>("CLIENT_MEMBER");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [notice, setNotice] = useState("");
  /** The join link, when the invitation email could not be sent. */
  const [link, setLink] = useState<{ email: string; url: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const date = (value: string) => new Date(value).toLocaleDateString(intlLocale(locale), { day: "numeric", month: "short", year: "numeric" });

  async function run(key: string, path: string, body?: unknown, done?: string) {
    setBusy(key);
    setError("");
    setNotice("");
    const result = await postJson(path, body);
    setBusy(null);
    if (!result.ok) {
      setError(result.error);
      return false;
    }
    if (done) setNotice(done);
    router.refresh();
    return true;
  }

  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy("invite");
    setError("");
    setFieldError("");
    setNotice("");
    setLink(null);
    setCopied(false);
    const result = await postJson<{ emailed: boolean; link?: string }>("/team/invitations", { email, role });
    setBusy(null);
    if (!result.ok) {
      if (result.fields.email) setFieldError(result.fields.email);
      else setError(result.error);
      return;
    }
    if (result.data.emailed || !result.data.link) setNotice(fmt(t.invited, { email }));
    else setLink({ email, url: result.data.link });
    setEmail("");
    router.refresh();
  }

  async function copyLink() {
    if (!link) return;
    await navigator.clipboard?.writeText(link.url).then(() => setCopied(true)).catch(() => {});
  }

  return (
    <div className="grid gap-4">
      <p className="text-sm text-mid">{team.canManage ? t.leadAdmin : t.leadMember}</p>

      <ul className="studio-team">
        {team.members.map((member) => {
          const self = member.id === meId;
          return (
            <li key={member.id} className="studio-team-row">
              <span className={`studio-avatar${member.avatarUrl ? " has-picture" : ""}`} aria-hidden="true">
                {member.avatarUrl
                  // eslint-disable-next-line @next/next/no-img-element -- a private image behind the login, not optimisable
                  ? <img src={member.avatarUrl} alt="" />
                  : member.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]!.toUpperCase()).join("") || "?"}
              </span>
              <span className="studio-team-who">
                <span className="font-semibold">{member.name}{self && <span className="font-normal text-mid"> ({t.you})</span>}</span>
                <span className="text-xs text-mid" dir="ltr">{member.email}</span>
                <span className="text-xs text-mid">{fmt(t.joined, { date: date(member.joinedAt) })}</span>
              </span>
              {team.canManage && !self ? (
                <span className="studio-team-actions">
                  <select className="input min-h-9 px-2 text-sm" aria-label={fmt(t.roleOf, { name: member.name })} value={member.role}
                    disabled={busy !== null}
                    onChange={(e) => void run(`role-${member.id}`, `/team/members/${encodeURIComponent(member.id)}/role`, { role: e.target.value }, t.saved)}>
                    {ROLES.map((r) => <option key={r} value={r}>{t.roles[r]}</option>)}
                  </select>
                  <button type="button" className="btn btn-outline min-h-9 px-3 text-sm text-danger" disabled={busy !== null}
                    onClick={async () => {
                      if (await confirmDialog(fmt(t.removeConfirm, { name: member.name }), { confirmLabel: t.remove, danger: true })) {
                        void run(`remove-${member.id}`, `/team/members/${encodeURIComponent(member.id)}/remove`);
                      }
                    }}>
                    {t.remove}
                  </button>
                </span>
              ) : (
                <span className="studio-team-role">{t.roles[member.role] ?? member.role}</span>
              )}
            </li>
          );
        })}
      </ul>

      {team.canManage && team.invitations.length > 0 && (
        <div className="grid gap-2">
          <h3 className="text-sm font-semibold">{t.pending}</h3>
          <ul className="studio-team">
            {team.invitations.map((invitation) => (
              <li key={invitation.id} className="studio-team-row">
                <span className="studio-avatar" aria-hidden="true">✉</span>
                <span className="studio-team-who">
                  <span className="font-semibold" dir="ltr">{invitation.email}</span>
                  <span className="text-xs text-mid">{t.roles[invitation.role]} · {fmt(t.expires, { date: date(invitation.expiresAt) })}</span>
                </span>
                <span className="studio-team-actions">
                  <button type="button" className="btn btn-outline min-h-9 px-3 text-sm" disabled={busy !== null}
                    onClick={async () => {
                      if (await confirmDialog(fmt(t.cancelConfirm, { email: invitation.email }), { danger: true })) {
                        void run(`cancel-${invitation.id}`, `/team/invitations/${encodeURIComponent(invitation.id)}/delete`);
                      }
                    }}>
                    {t.cancelInvite}
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {team.canManage && (
        <form onSubmit={invite} className="studio-team-invite grid gap-3">
          <div>
            <h3 className="text-sm font-semibold">{t.inviteTitle}</h3>
            <p className="text-xs text-mid">{t.inviteLead}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-[1fr_12rem]">
            <label className="field">{t.email}
              <input className="input" type="email" required maxLength={254} autoComplete="off" dir="ltr" value={email}
                placeholder={t.emailPlaceholder} aria-invalid={Boolean(fieldError)}
                onChange={(e) => { setEmail(e.target.value); setFieldError(""); }} />
              {fieldError && <span className="text-xs text-danger">{fieldError}</span>}
            </label>
            <label className="field">{t.role}
              <select className="input" value={role} onChange={(e) => setRole(e.target.value as TeamRole)}>
                {ROLES.map((r) => <option key={r} value={r}>{t.roles[r]}</option>)}
              </select>
            </label>
          </div>
          <p className="text-xs text-mid">{t.roleHelp}</p>
          <button type="submit" className="btn justify-self-start" disabled={busy !== null}>{busy === "invite" ? t.inviting : t.invite}</button>
        </form>
      )}

      {link && (
        <div className="studio-team-link" role="status">
          <p className="text-sm">{fmt(t.notEmailed, { email: link.email })}</p>
          <div className="flex flex-wrap items-center gap-2">
            <input className="input min-h-9 flex-1 px-2 font-mono text-xs" readOnly value={link.url} dir="ltr" onFocus={(e) => e.target.select()} />
            <button type="button" className="btn btn-outline min-h-9 px-3 text-sm" onClick={copyLink}>{copied ? t.copied : t.copyLink}</button>
          </div>
        </div>
      )}
      {notice && <p role="status" className="text-sm text-olive">{notice}</p>}
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    </div>
  );
}
