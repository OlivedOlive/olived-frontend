"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import groves from "@/assets/images/studio/groves.jpg";
import { LanguageSwitcher } from "@/components/studio/LanguageSwitcher";
import { StudioMark } from "@/components/studio/StudioMark";
import { afterLogin } from "@/lib/studio/after-login";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import type { Messages } from "@/lib/studio/i18n/messages/en";
import { digits } from "@/lib/studio/linked-code";
import { postJson } from "@/lib/studio/post";
import { useSubmitType } from "@/lib/use-ready";

type Input = { name: string; label: string; type: string; autoComplete: string; placeholder: string; hint?: string };

function inputsFor(mode: "login" | "register", m: Messages): Input[] {
  const t = m.auth;
  return mode === "login"
    ? [
      { name: "login", label: t.loginLabel, type: "text", autoComplete: "username", placeholder: t.loginPlaceholder },
      { name: "password", label: t.password, type: "password", autoComplete: "current-password", placeholder: t.passwordPlaceholder },
    ]
    : [
      { name: "name", label: t.name, type: "text", autoComplete: "name", placeholder: t.namePlaceholder },
      { name: "company", label: t.company, type: "text", autoComplete: "organization", placeholder: t.companyPlaceholder },
      { name: "email", label: t.email, type: "email", autoComplete: "email", placeholder: t.emailPlaceholder },
      { name: "password", label: t.password, type: "password", autoComplete: "new-password", placeholder: m.common.passwordPlaceholder, hint: m.common.passwordHint },
    ];
}

const never = () => () => {};
/** The page asked for in the link (?to=orders). Read in the browser, so the page itself stays static. */
const useTo = () => useSyncExternalStore(never, () => new URLSearchParams(window.location.search).get("to"), () => null);

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const submitType = useSubmitType();
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  // The OLIVED team also needs the code from their email: what was typed waits here for it.
  const [waiting, setWaiting] = useState<Record<string, FormDataEntryValue> | null>(null);
  const [code, setCode] = useState("");
  const { m } = useStudioI18n();
  const isLogin = mode === "login";
  const copy = m.auth[mode];
  const to = useTo();
  const page = afterLogin(to);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(waiting ? { ...waiting, code } : Object.fromEntries(new FormData(event.currentTarget)));
  }

  async function send(input: Record<string, FormDataEntryValue>) {
    setBusy(true);
    setError("");
    setFields({});
    const result = await postJson<{ codeNeeded?: boolean }>(`/auth/${mode}`, input);
    if (result.ok && result.data.codeNeeded) {
      setWaiting(input);
      setCode("");
      setBusy(false);
      return;
    }
    if (result.ok) {
      // A full page load with the new login cookie, so nothing from another account is reused.
      // /studio sends each person to their own start page.
      // With ?to=orders, the login page itself forwards: it knows the role, and an admin has no "My OLIVED".
      window.location.assign(page ? `/studio/login?to=${to}` : isLogin ? "/studio" : "/studio/designs");
      return;
    }
    // 403 on login: the password was right, but the account has no company any more.
    setError(isLogin && result.status === 403 ? m.auth.noCompany : result.error);
    setFields(result.fields);
    setBusy(false);
  }

  return (
    <main className="studio-auth">
      <aside className="studio-auth-art">
        <Image src={groves} alt={m.auth.artAlt} fill priority sizes="50vw"
          className="object-cover" placeholder="blur" />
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
          <div className="grid gap-1.5">
            <h1>{waiting ? m.forgot.code : copy.title}</h1>
            <p className="text-sm text-mid">{waiting ? m.forgot.artText : copy.lead}</p>
          </div>

          <form method="post" onSubmit={submit} className="grid gap-4">
            {waiting && (
              <label className="studio-auth-field">
                <span>{m.forgot.code}</span>
                <span className="studio-auth-input" data-invalid={Boolean(fields.code)}>
                  <input className="studio-code-input" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={12} required autoFocus
                    placeholder="000000" value={code} onChange={(e) => setCode(digits(e.target.value))} />
                </span>
                {fields.code && <span className="studio-auth-error">{fields.code}</span>}
              </label>
            )}
            {!waiting && inputsFor(mode, m).map(({ name, label, type, autoComplete, placeholder, hint }) => {
              const isPassword = type === "password";
              const invalid = Boolean(fields[name]);
              return (
                <label key={name} className="studio-auth-field">
                  <span className="flex items-center justify-between gap-2">
                    {label}
                    {isPassword && isLogin && <Link href="/studio/forgot" className="studio-auth-forgot">{m.auth.forgotLink}</Link>}
                  </span>
                  <span className="studio-auth-input" data-invalid={invalid}>
                    <input name={name} type={isPassword && showPassword ? "text" : type} autoComplete={autoComplete}
                      placeholder={placeholder} required aria-invalid={invalid} minLength={isPassword && !isLogin ? 10 : undefined}
                      onChange={isPassword ? (e) => setPassword(e.target.value) : undefined} />
                    {isPassword && (
                      <button type="button" className="studio-auth-eye" onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? m.common.hidePassword : m.common.showPassword} aria-pressed={showPassword}>
                        {showPassword ? m.common.hide : m.common.show}
                      </button>
                    )}
                  </span>
                  {invalid ? <span className="studio-auth-error">{fields[name]}</span>
                    : hint && (
                      <span className="studio-auth-hint" data-ok={password.length >= 10}>
                        {password.length >= 10 ? m.common.longEnough : hint}
                      </span>
                    )}
                </label>
              );
            })}
            {error && <p role="alert" className="studio-auth-alert">{error}</p>}
            <button type={submitType} className="studio-cta studio-auth-submit" disabled={busy || (waiting !== null && code.length !== 6)}>
              {busy ? <><span className="studio-spinner" aria-hidden="true" />{copy.busy}</> : <>{copy.submit} <span className="studio-arrow" aria-hidden="true">→</span></>}
            </button>
          </form>
          {waiting && (
            <div className="studio-reset-links">
              <button type="button" disabled={busy} onClick={() => void send({ login: waiting.login!, password: waiting.password! })}>{m.forgot.resend}</button>
              <button type="button" onClick={() => { setWaiting(null); setPassword(""); setError(""); setFields({}); }}>{m.forgot.otherEmail}</button>
            </div>
          )}

          <p className="studio-auth-switch">
            {copy.switchText} <Link href={`${isLogin ? "/studio/register" : "/studio/login"}${page ? `?to=${to}` : ""}`}>{copy.switchLink}</Link>
          </p>
        </div>

        {/* The website is a different root layout, so this is a full page load in the visitor's language. */}
        <Link href="/" className="studio-auth-back"><span className="studio-arrow" aria-hidden="true">←</span> {m.common.backToWebsite}</Link>
      </div>
    </main>
  );
}
