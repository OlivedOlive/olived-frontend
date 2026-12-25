"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import groves from "@/assets/images/studio/groves.jpg";
import { LanguageSwitcher } from "@/components/studio/LanguageSwitcher";
import { StudioMark } from "@/components/studio/StudioMark";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { fmt, rich } from "@/lib/studio/i18n/format";
import { digits, useLinkedCode } from "@/lib/studio/linked-code";
import { postJson } from "@/lib/studio/post";
import { useSubmitType } from "@/lib/use-ready";

const RESEND_SECONDS = 60;

/** Forgotten password: ask for a code by email, then set a new password with it. */
export function ForgotPasswordForm() {
  const submitType = useSubmitType();
  const params = useSearchParams();
  const { m } = useStudioI18n();
  const t = m.forgot;
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [stage, setStage] = useState<"email" | "code">(params.get("email") ? "code" : "email");
  // The email's button brings the code; what the person types replaces it.
  const linked = useLinkedCode();
  const [typed, setCode] = useState<string | null>(null);
  const code = typed ?? linked;
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  async function sendCode(event?: FormEvent) {
    event?.preventDefault();
    setBusy(true);
    setError("");
    setFields({});
    const result = await postJson("/auth/forgot", { email });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      setFields(result.fields);
      return;
    }
    setStage("code");
    setCode("");
    setWait(RESEND_SECONDS);
  }

  async function reset(event: FormEvent) {
    event.preventDefault();
    if (password !== confirm) {
      setFields({ confirm: m.common.passwordsDiffer });
      return;
    }
    setBusy(true);
    setError("");
    setFields({});
    const result = await postJson("/auth/reset", { email, code, password });
    if (result.ok) {
      // Logged in with the new password: a full page load, like a normal login.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- on purpose: a fresh page for the new login
      window.location.assign("/studio/designs");
      return;
    }
    setError(result.error);
    setFields(result.fields);
    setBusy(false);
  }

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
          <p>{t.artTitle}</p>
          <span>{t.artText}</span>
        </div>
      </aside>

      <div className="studio-auth-side">
        <div className="studio-auth-lang"><LanguageSwitcher /></div>
        <Link href="/studio" className="studio-brand studio-auth-brand-mobile" aria-label={m.common.homeLabel}>
          <StudioMark />
          <span className="studio-brand-name">OLIVED <span>Studio</span></span>
        </Link>

        <div className="studio-auth-card">
          <ol className="studio-reset-steps" aria-label={t.steps}>
            <li data-done={stage === "code"} aria-current={stage === "email" ? "step" : undefined}><span>1</span> {t.stepEmail}</li>
            <li aria-current={stage === "code" ? "step" : undefined}><span>2</span> {t.stepCode}</li>
          </ol>

          {stage === "email" ? (
            <>
              <div className="grid gap-1.5">
                <h1>{t.title}</h1>
                <p className="text-sm text-mid">{t.lead}</p>
              </div>
              <form onSubmit={sendCode} className="grid gap-4">
                <label className="studio-auth-field">
                  <span>{t.email}</span>
                  <span className="studio-auth-input" data-invalid={Boolean(fields.email)}>
                    <input type="email" autoComplete="email" required placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </span>
                  {fields.email && <span className="studio-auth-error">{fields.email}</span>}
                </label>
                {error && <p role="alert" className="studio-auth-alert">{error}</p>}
                <button type={submitType} className="studio-cta studio-auth-submit" disabled={busy}>
                  {busy ? <><span className="studio-spinner" aria-hidden="true" />{t.sendBusy}</> : <>{t.send} <span className="studio-arrow" aria-hidden="true">→</span></>}
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="grid gap-1.5">
                <h1>{t.codeTitle}</h1>
                <p className="text-sm text-mid">{rich(t.codeLead, { email: <strong dir="ltr">{email}</strong> })}</p>
              </div>
              <form onSubmit={reset} className="grid gap-4">
                <label className="studio-auth-field">
                  <span>{t.code}</span>
                  <span className="studio-auth-input" data-invalid={Boolean(fields.code)}>
                    <input className="studio-code-input" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={12} required
                      placeholder="000000" value={code} onChange={(e) => setCode(digits(e.target.value))} />
                  </span>
                  {fields.code && <span className="studio-auth-error">{fields.code}</span>}
                </label>
                <label className="studio-auth-field">
                  <span>{t.newPassword}</span>
                  <span className="studio-auth-input" data-invalid={Boolean(fields.password)}>
                    <input type={show ? "text" : "password"} autoComplete="new-password" required minLength={10} placeholder={m.common.passwordPlaceholder}
                      value={password} onChange={(e) => setPassword(e.target.value)} />
                    <button type="button" className="studio-auth-eye" onClick={() => setShow((v) => !v)} aria-pressed={show}
                      aria-label={show ? m.common.hidePassword : m.common.showPassword}>{show ? m.common.hide : m.common.show}</button>
                  </span>
                  {fields.password ? <span className="studio-auth-error">{fields.password}</span>
                    : <span className="studio-auth-hint" data-ok={password.length >= 10}>{password.length >= 10 ? m.common.longEnough : m.common.passwordHint}</span>}
                </label>
                <label className="studio-auth-field">
                  <span>{t.again}</span>
                  <span className="studio-auth-input" data-invalid={Boolean(fields.confirm)}>
                    <input type={show ? "text" : "password"} autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
                  </span>
                  {fields.confirm ? <span className="studio-auth-error">{fields.confirm}</span>
                    : confirm && <span className="studio-auth-hint" data-ok={confirm === password}>{confirm === password ? m.common.same : m.common.notSame}</span>}
                </label>
                {error && <p role="alert" className="studio-auth-alert">{error}</p>}
                <button type={submitType} className="studio-cta studio-auth-submit" disabled={busy || code.length !== 6}>
                  {busy ? <><span className="studio-spinner" aria-hidden="true" />{m.common.saving}</> : <>{t.submit} <span className="studio-arrow" aria-hidden="true">→</span></>}
                </button>
              </form>
              <div className="studio-reset-links">
                <button type="button" disabled={wait > 0 || busy} onClick={() => void sendCode()}>
                  {wait > 0 ? fmt(t.resendIn, { s: wait }) : t.resend}
                </button>
                <button type="button" onClick={() => { setStage("email"); setCode(""); setError(""); setFields({}); }}>{t.otherEmail}</button>
              </div>
            </>
          )}

          <p className="studio-auth-switch">{t.remembered} <Link href="/studio/login">{t.login}</Link></p>
        </div>
        <Link href="/" className="studio-auth-back"><span className="studio-arrow" aria-hidden="true">←</span> {m.common.backToWebsite}</Link>
      </div>
    </main>
  );
}
