"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { fmt } from "@/lib/studio/i18n/format";
import { postJson } from "@/lib/studio/post";
import type { StudioUser } from "@/lib/studio/types";

/** Profile pictures are cut to a square of this many pixels before upload: sharp, and small to send. */
const AVATAR_PX = 400;
const USERNAME = /^[a-z0-9](?:[a-z0-9._-]*[a-z0-9])?$/;

const initialsOf = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]!.toUpperCase()).join("") || "?";

/** "fit": the whole picture with a margin, best for a logo. "fill": the middle cut to a square, best for a photo. */
type Framing = "fit" | "fill";
/** Margin around a fitted logo, as a share of the side. */
const FIT_MARGIN = 0.1;

/**
 * Makes the square picture that is uploaded. Re-encoding also drops any location data a photo carried.
 * A fitted logo keeps its transparency.
 */
async function squarePicture(bitmap: ImageBitmap, framing: Framing): Promise<Blob> {
  const canvas = document.createElement("canvas");
  const side = Math.min(AVATAR_PX, Math.max(bitmap.width, bitmap.height));
  canvas.width = canvas.height = side;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  if (framing === "fill") {
    const crop = Math.min(bitmap.width, bitmap.height);
    ctx.drawImage(bitmap, (bitmap.width - crop) / 2, (bitmap.height - crop) / 2, crop, crop, 0, 0, side, side);
  } else {
    const room = side * (1 - 2 * FIT_MARGIN);
    const scale = Math.min(room / bitmap.width, room / bitmap.height);
    const w = bitmap.width * scale;
    const h = bitmap.height * scale;
    ctx.drawImage(bitmap, (side - w) / 2, (side - h) / 2, w, h);
  }
  // PNG (keeps a logo's transparency) or JPEG: every email app shows them, unlike WebP.
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, framing === "fit" ? "image/png" : "image/jpeg", 0.9));
  if (!blob) throw new Error("encode");
  return blob;
}

/** A picture chosen but not saved yet: both framings, ready to preview. */
type Pending = Record<Framing, { blob: Blob; url: string }>;

/** The signed-in user's picture, name and username. */
export function ProfileForm({ user }: { user: StudioUser }) {
  const router = useRouter();
  const { m } = useStudioI18n();
  const t = m.profile;
  const fileRef = useRef<HTMLInputElement>(null);
  const [avatar, setAvatar] = useState(user.avatarUrl);
  const [name, setName] = useState(user.name);
  const [username, setUsername] = useState(user.username ?? "");
  const [busy, setBusy] = useState<"" | "save" | "picture">("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ tone: "good" | "bad"; text: string } | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [framing, setFraming] = useState<Framing>("fit");

  // The preview pictures live in memory until the choice is saved or cancelled.
  useEffect(() => () => {
    if (pending) {
      URL.revokeObjectURL(pending.fit.url);
      URL.revokeObjectURL(pending.fill.url);
    }
  }, [pending]);

  const cleanUsername = username.trim().toLowerCase();
  const usernameHint = !cleanUsername
    ? t.usernameOptional
    : cleanUsername.length < 3
      ? t.usernameShort
      : USERNAME.test(cleanUsername)
        ? fmt(t.usernameOk, { name: cleanUsername })
        : t.usernameRules;

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setMessage(null);
    if (!/^image\/(png|jpeg|webp|gif|heic|heif|avif)$/.test(file.type)) {
      setMessage({ tone: "bad", text: t.notImage });
      return;
    }
    setBusy("picture");
    try {
      const bitmap = await createImageBitmap(file);
      const [fit, fill] = await Promise.all([squarePicture(bitmap, "fit"), squarePicture(bitmap, "fill")]);
      // Nearly square pictures (most photos) start on "fill"; logos and wide pictures on "fit".
      const ratio = bitmap.width / bitmap.height;
      bitmap.close();
      setFraming(ratio > 0.9 && ratio < 1.1 && file.type === "image/jpeg" ? "fill" : "fit");
      setPending({ fit: { blob: fit, url: URL.createObjectURL(fit) }, fill: { blob: fill, url: URL.createObjectURL(fill) } });
    } catch {
      setMessage({ tone: "bad", text: t.cannotOpen });
    }
    setBusy("");
  }

  async function savePicture() {
    if (!pending) return;
    const { blob } = pending[framing];
    setBusy("picture");
    setMessage(null);
    try {
      const res = await fetch("/api/studio/profile/avatar", { method: "POST", headers: { "Content-Type": blob.type }, body: blob });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "upload");
      setAvatar(data.avatarUrl);
      setPending(null);
      setMessage({ tone: "good", text: t.pictureUpdated });
      router.refresh();
    } catch (error) {
      const text = error instanceof Error && error.message !== "upload" && error.message !== "encode" ? error.message : "";
      setMessage({ tone: "bad", text: text || t.cannotUse });
    }
    setBusy("");
  }

  async function removePicture() {
    setBusy("picture");
    setMessage(null);
    const result = await postJson("/profile/avatar/delete");
    setBusy("");
    if (!result.ok) return setMessage({ tone: "bad", text: result.error });
    setAvatar(null);
    setMessage({ tone: "good", text: t.pictureRemoved });
    router.refresh();
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy("save");
    setFields({});
    setMessage(null);
    const result = await postJson<{ user: StudioUser }>("/auth/profile", { name, username: cleanUsername });
    setBusy("");
    if (!result.ok) {
      setFields(result.fields);
      setMessage({ tone: "bad", text: result.error });
      return;
    }
    setName(result.data.user.name);
    setUsername(result.data.user.username ?? "");
    setMessage({ tone: "good", text: t.saved });
    router.refresh();
  }

  return (
    <form onSubmit={save} className="grid gap-5">
      <div className="studio-profile-picture">
        <span className={`studio-avatar studio-avatar-lg${avatar ? " has-picture" : ""}`} aria-hidden="true">
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element -- a private image behind the login, not optimisable
            <img src={avatar} alt="" />
          ) : (
            initialsOf(name)
          )}
        </span>
        <div className="grid gap-2">
          <div className="flex flex-wrap gap-2">
            <button type="button" className="studio-cta-outline" onClick={() => fileRef.current?.click()} disabled={busy !== ""}>
              {busy === "picture" && !pending ? <><span className="studio-spinner" aria-hidden="true" />{t.opening}</> : avatar ? t.changePicture : t.uploadPicture}
            </button>
            {avatar && (
              <button type="button" className="studio-cta-outline" onClick={removePicture} disabled={busy !== ""}>
                {t.remove}
              </button>
            )}
          </div>
          <span className="text-xs text-mid">{t.pictureNote}</span>
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={upload} />
        </div>
      </div>

      {pending && (
        <div className="studio-frame-pick" role="group" aria-label={t.frameLabel}>
          <p className="text-sm font-semibold">{t.frameQuestion}</p>
          <div className="studio-frame-options">
            {(["fit", "fill"] as const).map((option) => (
              <button
                key={option}
                type="button"
                className="studio-frame-option"
                aria-pressed={framing === option}
                onClick={() => setFraming(option)}
              >
                <span className="studio-avatar studio-avatar-lg has-picture" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element -- a local preview, not yet uploaded */}
                  <img src={pending[option].url} alt="" />
                </span>
                <strong>{option === "fit" ? t.fit : t.fill}</strong>
                <span>{option === "fit" ? t.fitNote : t.fillNote}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="studio-cta" onClick={savePicture} disabled={busy !== ""}>
              {busy === "picture" ? <><span className="studio-spinner" aria-hidden="true" />{m.common.saving}</> : t.usePicture}
            </button>
            <button type="button" className="studio-cta-outline" onClick={() => setPending(null)} disabled={busy !== ""}>{m.common.cancel}</button>
          </div>
        </div>
      )}

      <label className="studio-auth-field">
        <span>{t.name}</span>
        <span className="studio-auth-input" data-invalid={Boolean(fields.name)}>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required maxLength={120} />
        </span>
        {fields.name && <span className="studio-auth-error">{fields.name}</span>}
      </label>

      <label className="studio-auth-field">
        <span>{t.username}</span>
        <span className="studio-auth-input" data-invalid={Boolean(fields.username)}>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            maxLength={30}
            spellCheck={false}
            autoCapitalize="none"
            placeholder={t.usernamePlaceholder}
            dir="ltr"
          />
        </span>
        {fields.username ? (
          <span className="studio-auth-error">{fields.username}</span>
        ) : (
          <span className="studio-auth-hint" data-ok={Boolean(cleanUsername) && cleanUsername.length >= 3 && USERNAME.test(cleanUsername)}>
            {usernameHint}
          </span>
        )}
      </label>

      {message && <p role="status" className={message.tone === "good" ? "studio-auth-ok" : "studio-auth-alert"}>{message.text}</p>}
      <button type="submit" className="studio-cta justify-self-start" disabled={busy !== ""}>
        {busy === "save" ? <><span className="studio-spinner" aria-hidden="true" />{m.common.saving}</> : t.save}
      </button>
    </form>
  );
}
