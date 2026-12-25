"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import groves from "@/assets/images/studio/groves.jpg";
import { LanguageSwitcher } from "@/components/studio/LanguageSwitcher";
import { StudioMark } from "@/components/studio/StudioMark";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { rich } from "@/lib/studio/i18n/format";
import { postJson } from "@/lib/studio/post";
import { useSubmitType } from "@/lib/use-ready";

type Invitation = { email: string; company: string; role: "CLIENT_ADMIN" | "CLIENT_MEMBER"; existingAccount: boolean };

/**
 * Accepting a team invitation from its email link (/studio/join?token=…). The token is sent in request
 * bodies only, and taken out of the address bar once read, so it does not stay in the browser history.
 */
export function JoinForm() {
  const submitType = useSubmitType();
  const params = useSearchParams();
  const { m } = useStudioI18n();
  const t = m.join;
  // Read once: the address bar is cleaned below, and the token must survive that.
  const [token] = useState(() => params.get("token") ?? "");
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [problem, setProblem] = useState(token ? "" : t.noToken);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!token) return;
    window.history.replaceState(null, "", "/studio/join");
    let current = true;
    void postJson<Invitation>("/invitations/open", { token }).then((result) => {
      if (!current) return;
      if (result.ok) setInvitation(result.data);
      else setProblem(result.error);
    });
    return () => { current = false; };
  }, [token]);

  async function accept(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setFields({});
    const result = await postJson("/invitations/accept", { token, password, ...(invitation?.existingAccount ? {} : { name }) });
    if (result.ok) {
      // Logged in as the new team member: a full page load, like a normal login.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- on purpose: a fresh page for the new login
      window.location.assign("/studio/designs");
      return;
    }
    setError(result.error);
    setFields(result.fields);
    setBusy(false);
  }

  const role = invitation ? m.team.roles[invitation.role] ?? invitation.role : "";
  const lead = invitation && rich(invitation.existingAccount ? t.leadExisting : t.lead, {
    company: <strong>{invitation.company}</strong>,
    role: <strong>{role}</strong>,
    email: <strong dir="ltr">{invitation.email}</strong>,
  });

  return (
    <main className="studio-auth">
      <aside className="studio-auth-art">
        <Image src={groves} alt={m.auth.artAlt} fill priority sizes="50vw" className="object-cover" placeholder="blur" />
        <div className="studio-auth-art-shade" />
        <Link href="/studio" className="studio-brand studio-auth-brand" aria-label={m.common.homeLabel}>
          <StudioMark />
          <span className="studio-brand-name">OLIVED <span>Studio</span></span>
        </Link>
        <div className="studio-auth-caption">
          <p>{m.auth.artTitle}</p>
          <span>{m.auth.artText}</span>
        </div>
      </aside>

      <div className="studio-auth-side">
        <div className="studio-auth-lang"><LanguageSwitcher /></div>
        <Link href="/studio" className="studio-brand studio-auth-brand-mobile" aria-label={m.common.homeLabel}>
          <StudioMark />
          <span className="studio-brand-name">OLIVED <span>Studio</span></span>
        </Link>

        <div className="studio-auth-card">
          {problem ? (
            <div className="grid gap-3">
              <h1>{t.invalidTitle}</h1>
              <p role="alert" className="studio-auth-alert">{problem}</p>
              <Link href="/studio/login" className="studio-cta studio-auth-submit">{t.toLogin}</Link>
            </div>
          ) : !invitation ? (
            <p className="text-sm text-mid" role="status">{t.loading}</p>
          ) : (
            <>
              <div className="grid gap-1.5">
                <h1>{t.title.replace("{company}", invitation.company)}</h1>
                <p className="text-sm text-mid">{lead}</p>
              </div>
              <form onSubmit={accept} className="grid gap-4">
                {!invitation.existingAccount && (
                  <label className="studio-auth-field">
                    <span>{m.auth.name}</span>
                    <span className="studio-auth-input" data-invalid={Boolean(fields.name)}>
                      <input name="name" autoComplete="name" required maxLength={120} placeholder={m.auth.namePlaceholder}
                        value={name} onChange={(e) => setName(e.target.value)} aria-invalid={Boolean(fields.name)} />
                    </span>
                    {fields.name && <span className="studio-auth-error">{fields.name}</span>}
                  </label>
                )}
                <label className="studio-auth-field">
                  <span>{invitation.existingAccount ? m.auth.password : t.newPassword}</span>
                  <span className="studio-auth-input" data-invalid={Boolean(fields.password)}>
                    <input name="password" type={show ? "text" : "password"} required
                      autoComplete={invitation.existingAccount ? "current-password" : "new-password"}
                      minLength={invitation.existingAccount ? undefined : 10}
                      placeholder={invitation.existingAccount ? m.auth.passwordPlaceholder : m.common.passwordPlaceholder}
                      value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={Boolean(fields.password)} />
                    <button type="button" className="studio-auth-eye" onClick={() => setShow((v) => !v)} aria-pressed={show}
                      aria-label={show ? m.common.hidePassword : m.common.showPassword}>
                      {show ? m.common.hide : m.common.show}
                    </button>
                  </span>
                  {fields.password ? <span className="studio-auth-error">{fields.password}</span>
                    : !invitation.existingAccount && (
                      <span className="studio-auth-hint" data-ok={password.length >= 10}>
                        {password.length >= 10 ? m.common.longEnough : m.common.passwordHint}
                      </span>
                    )}
                </label>
                {/* The login is the invited email; a password manager saves it with the password. */}
                <input type="email" name="email" autoComplete="username" value={invitation.email} readOnly hidden />
                {error && <p role="alert" className="studio-auth-alert">{error}</p>}
                <button type={submitType} className="studio-cta studio-auth-submit" disabled={busy}>
                  {busy ? <><span className="studio-spinner" aria-hidden="true" />{t.busy}</> : <>{t.submit} <span className="studio-arrow" aria-hidden="true">→</span></>}
                </button>
              </form>
            </>
          )}
        </div>

        <Link href="/" className="studio-auth-back"><span className="studio-arrow" aria-hidden="true">←</span> {m.common.backToWebsite}</Link>
      </div>
    </main>
  );
}
